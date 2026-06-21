import { CalibrationRejectionReason, CalibrationResult } from '../types/calibration.types';
import { RawImuSample, Vector3 } from '../types/sensor.types';
import { add, eulerToQuaternion, finiteVector, magnitude, normalize, scale, subtract } from './vectorMath';

const ZERO: Vector3 = { x: 0, y: 0, z: 0 };
const axes = ['x', 'y', 'z'] as const;
const meanVector = (values: Vector3[]): Vector3 => values.length
  ? scale(values.reduce(add, ZERO), 1 / values.length)
  : { ...ZERO };
const median = (values: number[]): number => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const madVector = (values: Vector3[]): Vector3 => Object.fromEntries(axes.map((axis) => {
  const center = median(values.map((value) => value[axis]));
  return [axis, median(values.map((value) => Math.abs(value[axis] - center)))];
})) as unknown as Vector3;

export interface CalibrationOptions {
  minimumDurationMs?: number;
  minimumSamples?: number;
  minimumRateHz?: number;
  maximumAccelerationMad?: number;
  maximumGyroscopeMad?: number;
  maximumAccelerationBias?: number;
  maximumGyroscopeBias?: number;
}

export function calibrateStationary(samples: RawImuSample[], options: CalibrationOptions = {}): CalibrationResult {
  const startedAtMs = samples[0]?.sensorTimestampMs ?? 0;
  const completedAtMs = samples.at(-1)?.sensorTimestampMs ?? startedAtMs;
  const rawIntervals = samples.slice(1).map((sample, index) => sample.sensorTimestampMs - samples[index].sensorTimestampMs);
  const intervals = rawIntervals.filter((value) => value > 0 && Number.isFinite(value));
  const medianInterval = median(intervals);
  const observedRateHz = medianInterval > 0 ? 1000 / medianInterval : 0;
  const timestampJitterMs = median(intervals.map((value) => Math.abs(value - medianInterval)));
  const structurallyValid = samples.filter((sample) => Number.isFinite(sample.sensorTimestampMs)
    && finiteVector(sample.acceleration)
    && finiteVector(sample.rotationRate));
  const acceleration = structurallyValid.map((sample) => sample.acceleration);
  const gyroscope = structurallyValid.map((sample) => sample.rotationRate);
  const gravityValues = structurallyValid.flatMap((sample) => finiteVector(sample.accelerationIncludingGravity) ? [sample.accelerationIncludingGravity!] : []);
  const accelerometerBias = meanVector(acceleration);
  const gyroscopeBias = meanVector(gyroscope);
  const gravityVector = meanVector(gravityValues);
  const accelerationNoiseMad = madVector(acceleration);
  const gyroscopeNoiseMad = madVector(gyroscope);
  const rejectionReasons: CalibrationRejectionReason[] = [];
  if (completedAtMs - startedAtMs < (options.minimumDurationMs ?? 2000)) rejectionReasons.push('INSUFFICIENT_DURATION');
  if (samples.length < (options.minimumSamples ?? 100)) rejectionReasons.push('INSUFFICIENT_SAMPLES');
  if (observedRateHz < (options.minimumRateHz ?? 40)) rejectionReasons.push('LOW_SAMPLE_RATE');
  if (magnitude(accelerationNoiseMad) > (options.maximumAccelerationMad ?? 0.2)) rejectionReasons.push('EXCESSIVE_ACCELERATION_NOISE');
  if (magnitude(gyroscopeNoiseMad) > (options.maximumGyroscopeMad ?? 2)) rejectionReasons.push('EXCESSIVE_GYROSCOPE_NOISE');
  if (magnitude(accelerometerBias) > (options.maximumAccelerationBias ?? 0.5)) rejectionReasons.push('EXCESSIVE_ACCELERATION_BIAS');
  if (magnitude(gyroscopeBias) > (options.maximumGyroscopeBias ?? 5)) rejectionReasons.push('EXCESSIVE_GYROSCOPE_BIAS');
  const gravityMagnitude = magnitude(gravityVector);
  if (gravityValues.length < samples.length * 0.8 || gravityMagnitude < 7 || gravityMagnitude > 12.5) rejectionReasons.push('IMPLAUSIBLE_GRAVITY');
  if (timestampJitterMs > Math.max(3, medianInterval * 0.5)) rejectionReasons.push('IRREGULAR_TIMESTAMPS');
  if (structurallyValid.length !== samples.length || rawIntervals.some((value) => !Number.isFinite(value) || value <= 0)) rejectionReasons.push('INVALID_TIMESTAMPS');
  const firstOrientation = structurallyValid.find((sample) => sample.orientation)?.orientation;
  const quality = Math.max(0, 1
    - rejectionReasons.length * 0.16
    - Math.min(0.25, magnitude(accelerationNoiseMad) / 2)
    - Math.min(0.2, timestampJitterMs / 50));
  return {
    schemaVersion: 1,
    startedAtMs,
    completedAtMs,
    sampleCount: samples.length,
    observedRateHz,
    accelerometerBias,
    gyroscopeBias,
    gravityVector,
    initialOrientation: firstOrientation ? eulerToQuaternion(firstOrientation.alpha, firstOrientation.beta, firstOrientation.gamma) : undefined,
    accelerationNoiseMad,
    gyroscopeNoiseMad,
    timestampJitterMs,
    quality,
    valid: rejectionReasons.length === 0,
    rejectionReasons,
  };
}

export function calibrateMovementAxis(samples: RawImuSample[], calibration: CalibrationResult): CalibrationResult {
  const values = samples.map((sample) => subtract(sample.acceleration, calibration.accelerometerBias));
  if (!values.length) return { ...calibration, valid: false, rejectionReasons: [...calibration.rejectionReasons, 'AMBIGUOUS_MOVEMENT_AXIS'] };
  let axis: Vector3 = { x: 1, y: 1, z: 1 };
  for (let iteration = 0; iteration < 12; iteration += 1) {
    const projected = values.reduce((sum, value) => add(sum, scale(value, value.x * axis.x + value.y * axis.y + value.z * axis.z)), ZERO);
    axis = normalize(projected);
  }
  const totalEnergy = values.reduce((sum, value) => sum + magnitude(value) ** 2, 0);
  const primaryEnergy = values.reduce((sum, value) => sum + (value.x * axis.x + value.y * axis.y + value.z * axis.z) ** 2, 0);
  const axisConfidence = totalEnergy > 0 ? primaryEnergy / totalEnergy : 0;
  const ambiguous = axisConfidence < 0.65;
  return {
    ...calibration,
    movementAxis: axis,
    axisConfidence,
    valid: calibration.valid && !ambiguous,
    rejectionReasons: ambiguous && !calibration.rejectionReasons.includes('AMBIGUOUS_MOVEMENT_AXIS')
      ? [...calibration.rejectionReasons, 'AMBIGUOUS_MOVEMENT_AXIS']
      : calibration.rejectionReasons,
  };
}
