import { createAdaptiveThresholds } from '../src/sensors/pipeline/adaptiveThresholds';
import { segmentRepetitions } from '../src/sensors/pipeline/motionSegmentation';
import { RepStateMachine } from '../src/sensors/pipeline/repStateMachine';
import { StreamingMotionFeatures } from '../src/sensors/pipeline/motionFeatures';
import { EXERCISE_SENSOR_PROFILES } from '../src/sensors/profiles/exerciseProfiles';
import { validateExerciseProfile } from '../src/sensors/profiles/profileValidation';
import { CalibrationResult } from '../src/sensors/types/calibration.types';
import { ProcessedImuSample } from '../src/sensors/types/processedSample.types';

const assert = (condition: unknown, message: string) => { if (!condition) throw new Error(message); };
const profile = EXERCISE_SENSOR_PROFILES['machine-chest-press'];
const calibration: CalibrationResult = {
  schemaVersion: 1, startedAtMs: 0, completedAtMs: 3000, sampleCount: 300, observedRateHz: 100,
  accelerometerBias: { x: 0, y: 0, z: 0 }, gyroscopeBias: { x: 0, y: 0, z: 0 },
  gravityVector: { x: 0, y: 0, z: 9.80665 }, initialOrientation: { w: 1, x: 0, y: 0, z: 0 },
  accelerationNoiseMad: { x: 0.01, y: 0, z: 0 }, gyroscopeNoiseMad: { x: 0, y: 0, z: 0 },
  timestampJitterMs: 0, movementAxis: { x: 1, y: 0, z: 0 }, axisConfidence: 0.98,
  quality: 0.95, valid: true, rejectionReasons: [],
};
const sample = (timestampMs: number, acceleration = 0, options: Partial<ProcessedImuSample> = {}): ProcessedImuSample => ({
  timestampMs, source: 'mobile-imu', linearAccelerationWorld: { x: acceleration, y: 0, z: 0 },
  primaryAcceleration: acceleration, primaryAccelerationForMetrics: acceleration, offAxisAcceleration: 0,
  rotationRate: { x: 0, y: 0, z: 0 }, orientation: { w: 1, x: 0, y: 0, z: 0 },
  interpolated: false, modifiedBySpikeFilter: false, discontinuityBefore: false, quality: 0.98, warnings: [], ...options,
});
const rest = (start: number, duration: number) => Array.from({ length: duration / 10 }, (_, index) => sample(start + index * 10));
const rep = (start: number, duration = 2000, amplitude = 0.4) => Array.from({ length: duration / 10 + 1 }, (_, index) => {
  const timeMs = index * 10;
  const omega = 2 * Math.PI / (duration / 1000);
  return sample(start + timeMs, amplitude * omega * omega / 2 * Math.cos(omega * timeMs / 1000));
});
const rotationRep = (start: number, duration = 2000) => Array.from({ length: duration / 10 + 1 }, (_, index) => {
  const timeMs = index * 10;
  return sample(start + timeMs, 0, { rotationRate: { x: 0, y: 0, z: Math.sin(2 * Math.PI * timeMs / duration) } });
});

assert(validateExerciseProfile(profile).length === 0, 'Default exercise profile is invalid.');
const thresholds = createAdaptiveThresholds(0.01, profile);
assert(thresholds.motionStart > thresholds.motionStop, 'Adaptive thresholds do not provide hysteresis.');

const validStream = [...rest(0, 300), ...rep(300), ...rest(2310, 600)];
const first = segmentRepetitions(validStream, profile, calibration);
const second = segmentRepetitions(validStream, profile, calibration);
assert(JSON.stringify(first) === JSON.stringify(second), 'Rep boundaries are not deterministic.');
assert(first.length === 1, `Expected one candidate, received ${first.length}.`);
assert(first[0].accepted, `Controlled rep rejected: ${first[0].rejectionReasons.join(', ')}`);
assert(first[0].samples[0].timestampMs === first[0].startedAtMs, 'Candidate samples omit the sustained-motion onset.');
assert(first[0].firstPhase.phase === 'eccentric' && first[0].secondPhase?.phase === 'concentric', 'Eccentric-first phase mapping failed.');

const concentricProfile = { ...profile, exerciseId: 'test-concentric', phaseOrder: 'concentric-first' as const };
const concentric = segmentRepetitions(validStream, concentricProfile, calibration);
assert(concentric[0]?.firstPhase.phase === 'concentric' && concentric[0].secondPhase?.phase === 'eccentric', 'Concentric-first phase mapping failed.');

const rotationProfile = EXERCISE_SENSOR_PROFILES['barbell-curl'];
const rotationNoise = rest(0, 300).map((value) => ({ ...value, rotationRate: { x: 0.02, y: 0, z: 0 } }));
const rotation = segmentRepetitions([...rotationNoise, ...rotationRep(300), ...rest(2310, 600)], rotationProfile, calibration);
assert(rotation.length === 1 && rotation[0].accepted, `Rotation-driven rep rejected: ${rotation[0]?.rejectionReasons.join(', ')}`);

const baseRep = rep(300);
const pausedReturn = baseRep.slice(101).map((value, index) => ({ ...value, timestampMs: 3010 + index * 10 }));
const longPause = segmentRepetitions([...rest(0, 300), ...baseRep.slice(0, 101), ...rest(1310, 1700), ...pausedReturn, ...rest(4020, 400)], profile, calibration);
assert(longPause.some((candidate) => candidate.rejectionReasons.includes('missing-return-phase')), 'An excessive turnaround pause was not rejected.');

const partial = segmentRepetitions([...rest(0, 300), ...rep(300).slice(0, 100), ...rest(1300, 300)], profile, calibration);
assert(partial.length === 1 && !partial[0].accepted, 'Partial motion should produce a rejected candidate.');
assert(partial[0].rejectionReasons.includes('missing-return-phase'), 'Partial motion lacks its expected rejection reason.');

const discontinuous = [...validStream];
discontinuous[80] = { ...discontinuous[80], discontinuityBefore: true };
const broken = segmentRepetitions(discontinuous, profile, calibration);
assert(broken.some((candidate) => candidate.rejectionReasons.includes('sampling-discontinuity')), 'A discontinuity did not invalidate its candidate.');

const featureExtractor = new StreamingMotionFeatures('translation');
featureExtractor.update(sample(0));
featureExtractor.update(sample(10, 1));
const afterGap = featureExtractor.update(sample(1000, 10, { discontinuityBefore: true }));
assert(afterGap.velocityTrend === 0 && afterGap.displacementProxy === 0, 'Discontinuity integrated the prior interval into fresh state.');

const detector = new RepStateMachine(profile, thresholds, calibration.quality, calibration.initialOrientation);
detector.update(sample(0, 0, { orientation: { w: Math.cos(Math.PI / 8), x: Math.sin(Math.PI / 8), y: 0, z: 0 } }));
assert(detector.snapshot(0).state === 'RECALIBRATION_REQUIRED', 'Placement shift did not stop automatic counting.');
detector.reset();
assert(detector.snapshot(0).state === 'IDLE', 'Detector reset did not restore IDLE.');

console.log(`Phase 4 verification passed: ${first.length} accepted rep, explicit partial/discontinuity rejection, deterministic replay.`);
