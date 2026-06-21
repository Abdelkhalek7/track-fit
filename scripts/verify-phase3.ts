import { calibrateMovementAxis, calibrateStationary } from '../src/sensors/pipeline/calibration';
import { DEFAULT_FILTER_CONFIGURATION } from '../src/sensors/pipeline/filterConfiguration';
import { ButterworthLowPass } from '../src/sensors/pipeline/lowPassFilter';
import { PreprocessingPipeline } from '../src/sensors/pipeline/preprocessingPipeline';
import { resampleUniform } from '../src/sensors/pipeline/resampling';
import { validateSamples } from '../src/sensors/pipeline/sampleValidation';
import { HampelVectorFilter } from '../src/sensors/pipeline/spikeFilter';
import { eulerToQuaternion, rotateVector } from '../src/sensors/pipeline/vectorMath';
import { RawImuSample } from '../src/sensors/types/sensor.types';

const assert = (condition: unknown, message: string) => { if (!condition) throw new Error(message); };
const sample = (timestamp: number, x = 0): RawImuSample => ({
  schemaVersion: 1,
  source: 'mobile-imu',
  sensorTimestampMs: timestamp,
  receivedTimestampMs: timestamp,
  acceleration: { x, y: Math.sin(timestamp / 100) * 0.002, z: 0 },
  accelerationIncludingGravity: { x: 0, y: 0, z: 9.80665 },
  rotationRate: { x: 0.01, y: 0, z: 0 },
  orientation: { alpha: 0, beta: 0, gamma: 0 },
});

const stationary = Array.from({ length: 301 }, (_, index) => sample(index * 10));
const calibration = calibrateStationary(stationary);
assert(calibration.valid, `Stable calibration rejected: ${calibration.rejectionReasons.join(', ')}`);

const moving = stationary.map((value, index) => ({ ...value, acceleration: { ...value.acceleration, x: Math.sin(index) * 2 } }));
assert(!calibrateStationary(moving).valid, 'Moving calibration should be rejected.');
const rotating = stationary.map((value) => ({ ...value, rotationRate: { x: 30, y: 0, z: 0 } }));
assert(calibrateStationary(rotating).rejectionReasons.includes('EXCESSIVE_GYROSCOPE_BIAS'), 'Steady rotation should be rejected.');

const demo = Array.from({ length: 100 }, (_, index) => sample(index * 10, Math.sin(index / 10) * 2));
const axisCalibration = calibrateMovementAxis(demo, calibration);
assert((axisCalibration.axisConfidence ?? 0) > 0.9, 'Movement axis confidence is unexpectedly low.');

const timing = validateSamples([sample(0), sample(10), sample(30), sample(100)], { nominalIntervalMs: 10 });
const resampled = resampleUniform(timing, 100, 50);
assert(resampled.some((value) => value.sensorTimestampMs === 20 && value.interpolated), 'Short gap was not interpolated.');
assert(resampled.some((value) => value.sensorTimestampMs === 100 && value.discontinuityBefore), 'Large gap did not create a discontinuity.');
const clockReset = resampleUniform(validateSamples([sample(0), sample(10), sample(5), sample(20)], { nominalIntervalMs: 10 }), 100, 50);
assert(clockReset.some((value) => value.sensorTimestampMs === 20 && value.discontinuityBefore), 'Backward timestamp discontinuity was not propagated.');

const spike = new HampelVectorFilter(7, 4.5, 0.05, 2);
const isolated = spike.filterSeries([
  ...Array.from({ length: 6 }, () => ({ x: 0, y: 0, z: 0 })),
  { x: 20, y: 0, z: 0 },
  ...Array.from({ length: 6 }, () => ({ x: 0, y: 0, z: 0 })),
]);
assert(isolated[6].modified, 'Isolated spike was not replaced.');
const sustained = spike.filterSeries([
  ...Array.from({ length: 6 }, () => ({ x: 0, y: 0, z: 0 })),
  ...Array.from({ length: 4 }, () => ({ x: 20, y: 0, z: 0 })),
  ...Array.from({ length: 6 }, () => ({ x: 0, y: 0, z: 0 })),
]);
assert(sustained.slice(6, 10).every((result) => !result.modified), 'Sustained motion was partially replaced.');

const close = (actual: number, expected: number) => Math.abs(actual - expected) < 1e-9;
const betaRotation = rotateVector({ x: 0, y: 1, z: 0 }, eulerToQuaternion(0, Math.PI / 2, 0));
assert(close(betaRotation.z, 1), 'Expo beta must rotate around X.');
const gammaRotation = rotateVector({ x: 0, y: 0, z: 1 }, eulerToQuaternion(0, 0, Math.PI / 2));
assert(close(gammaRotation.x, 1), 'Expo gamma must rotate around Y.');

const lowPass = new ButterworthLowPass(100, 8);
lowPass.reset(2);
assert(Math.abs(lowPass.update(2) - 2) < 1e-9, 'Low-pass DC initialization is incorrect.');

const configuredCalibration = { ...axisCalibration, valid: true, rejectionReasons: [] as typeof axisCalibration.rejectionReasons };
const first = new PreprocessingPipeline(configuredCalibration, DEFAULT_FILTER_CONFIGURATION).process(demo);
const second = new PreprocessingPipeline(configuredCalibration, DEFAULT_FILTER_CONFIGURATION).process(demo);
assert(JSON.stringify(first) === JSON.stringify(second), 'Repeated preprocessing is not deterministic.');
assert(first.length > 0, 'Preprocessing emitted no samples.');

console.log(`Phase 3 verification passed: ${first.length} deterministic processed samples.`);
