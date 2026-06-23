import { coefficientOfVariation } from '../src/sensors/pipeline/consistencyMetrics';
import { calculateRepMetrics } from '../src/sensors/pipeline/repMetricsCalculator';
import { estimateRotationRom, estimateTranslationRom } from '../src/sensors/pipeline/romEstimator';
import { calculateSetMetrics } from '../src/sensors/pipeline/setMetricsCalculator';
import { calculateTempo } from '../src/sensors/pipeline/tempoCalculator';
import { estimateRepVelocity } from '../src/sensors/pipeline/velocityEstimator';
import { calculateVelocityLoss } from '../src/sensors/pipeline/velocityLoss';
import { EXERCISE_SENSOR_PROFILES } from '../src/sensors/profiles/exerciseProfiles';
import { ProcessedImuSample } from '../src/sensors/types/processedSample.types';
import { RepCandidate } from '../src/sensors/types/segmentation.types';

const assert = (condition: unknown, message: string) => { if (!condition) throw new Error(message); };
const close = (actual: number | null, expected: number, tolerance = 1e-6) => assert(actual !== null && Math.abs(actual - expected) <= tolerance, `Expected ${expected}, received ${actual}`);
const sample = (timestampMs: number, acceleration: number, options: Partial<ProcessedImuSample> = {}): ProcessedImuSample => ({
  timestampMs, source: 'mobile-imu', linearAccelerationWorld: { x: acceleration, y: 0, z: 0 }, primaryAcceleration: acceleration,
  primaryAccelerationForMetrics: acceleration, offAxisAcceleration: 0, rotationRate: { x: 0, y: 0, z: 0 }, interpolated: false,
  modifiedBySpikeFilter: false, discontinuityBefore: false, quality: 1, warnings: [], ...options,
});
const samples = Array.from({ length: 201 }, (_, index) => {
  const t = index / 100;
  return sample(index * 10, Math.PI * Math.PI * Math.cos(Math.PI * t));
});
const preStartSamples = Array.from({ length: 11 }, (_, index) => sample(-100 + index * 10, 0));
const candidate = (id: string, velocityScale = 1): RepCandidate => ({
  id, exerciseProfileVersion: 'rep-profile-v1', startedAtMs: 0, turnaroundAtMs: 1000, completedAtMs: 2000,
  firstPhase: { phase: 'eccentric', startedAtMs: 0, endedAtMs: 1000, amplitude: 1 },
  turnaround: { phase: 'turnaround', startedAtMs: 1000, endedAtMs: 1100, amplitude: 1 },
  secondPhase: { phase: 'concentric', startedAtMs: 1100, endedAtMs: 2000, amplitude: 1 },
  preStartSamples,
  samples: samples.map((value) => ({ ...value, primaryAccelerationForMetrics: value.primaryAccelerationForMetrics * velocityScale })),
  discontinuities: 0, offAxisRatio: 0.1, amplitude: 1, baselineReturnError: 0, accepted: true, confidence: 0.95,
  confidenceBreakdown: { calibration: 1, continuity: 1, phaseCompleteness: 1, duration: 1, amplitude: 1, baselineReturn: 1, offAxis: 1, endpointStability: 1 },
  rejectionReasons: [],
});

const tempo = calculateTempo(candidate('tempo'));
assert(tempo.eccentricDurationMs === 1000 && tempo.pauseDurationMs === 100 && tempo.concentricDurationMs === 900 && tempo.totalDurationMs === 2000, 'Phase timing is incorrect.');
const velocity = estimateRepVelocity(samples, preStartSamples)!;
assert(velocity.valid, 'Known endpoint-stationary acceleration should produce valid velocity.');
close(velocity.correctedVelocityMps[50], Math.PI, 0.001);
const rom = estimateTranslationRom(samples, velocity)!;
close(rom.value, 2, 0.001);
const drifted = estimateRepVelocity(samples.map((value) => ({ ...value, primaryAccelerationForMetrics: value.primaryAccelerationForMetrics + 0.1 })), preStartSamples)!;
assert(drifted.valid && drifted.diagnostics.appliedCorrectionMps > 0.19, 'Bounded drift correction was not recorded.');
assert(estimateRepVelocity(samples.map((value) => ({ ...value, primaryAccelerationForMetrics: value.primaryAccelerationForMetrics + 1 })), preStartSamples)?.valid === false, 'Excessive correction did not invalidate velocity.');
assert(estimateRepVelocity(samples)?.valid === false, 'Velocity without a verified pre-motion rest endpoint was accepted.');
const rotationSamples = Array.from({ length: 101 }, (_, index) => sample(index * 10, 0, { rotationRate: { x: 0, y: 0, z: 90 } }));
close(estimateRotationRom(rotationSamples, 1)!.value, 90, 0.001);
assert(coefficientOfVariation([1, 1]) === null, 'Consistency must require three reps.');
close(calculateVelocityLoss([1, 0.9, 0.8])!, 15.7894736842, 0.0001);
close(calculateVelocityLoss([1, 0.9, 1.1])!, -4.7619047619, 0.0001);

const profile = EXERCISE_SENSOR_PROFILES['machine-chest-press'];
const context = { pipelineVersion: 'metrics-v1', source: 'mobile-imu' as const, placementProfileId: 'phone-armband', enteredWeightKg: 50, manualRepOverride: 4, calibrationValid: true };
const set = calculateSetMetrics([candidate('a'), candidate('b', 0.9), candidate('c', 0.8)], profile, context, 0.95);
assert(set.schemaVersion === 1 && set.reps.every((rep) => rep.schemaVersion === 1), 'Metric schemas are not versioned.');
assert(set.effectiveVolumeKg === 150 && set.confirmedVolumeKg === 200, 'Sensor and confirmed volume provenance is incorrect.');
assert(set.validForProgression, `Valid set was blocked: ${set.invalidationReasons.join(', ')}`);
const interpolatedFinal = candidate('interpolated');
interpolatedFinal.samples = interpolatedFinal.samples.map((value) => ({ ...value, interpolated: true }));
const invalidFinal = calculateSetMetrics([candidate('a'), candidate('b'), candidate('c'), interpolatedFinal], profile, context, 0.95);
assert(invalidFinal.velocityLossPercent === null, 'An invalid final accepted rep did not suppress velocity loss.');
assert(!invalidFinal.validForProgression && invalidFinal.invalidationReasons.includes('low-set-confidence'), 'Zero-confidence kinematics remained progression eligible.');
const blocked = calculateSetMetrics([candidate('only')], profile, { ...context, enteredWeightKg: null, calibrationValid: false }, 0.4);
assert(!blocked.validForProgression && blocked.invalidationReasons.includes('invalid-calibration') && blocked.invalidationReasons.includes('missing-load') && blocked.invalidationReasons.includes('insufficient-valid-reps'), 'Progression gates omitted required reasons.');
assert(JSON.stringify(calculateRepMetrics(candidate('stable'), 1, profile, 'metrics-v1', 0.95)) === JSON.stringify(calculateRepMetrics(candidate('stable'), 1, profile, 'metrics-v1', 0.95)), 'Metric output is not deterministic.');

console.log('Phase 5 verification passed: timing, drift correction, translation/rotation ROM, consistency, velocity loss, volume, and progression gates.');
