import activeWorkoutReducer, { saveSensorSetResult, startWorkout } from '../src/store/slices/activeWorkoutSlice';
import sensorSessionReducer, { sensorSessionActions } from '../src/features/sensor-session/sensorSessionSlice';
import type { SensorSetMetrics } from '../src/sensors/types/metrics.types';

const assert = (condition: unknown, message: string) => { if (!condition) throw new Error(message); };
const target = { exerciseId: 'logged-exercise-1', setId: 'set-1', profileId: 'machine-chest-press', placementProfileId: 'phone-armband', enteredWeightKg: 50, setType: 'working' as const };
let sensor = sensorSessionReducer(undefined, sensorSessionActions.prepareSensorSet(target));
sensor = sensorSessionReducer(sensor, sensorSessionActions.sensorSetStarted());
assert(sensor.status === 'PREPARING', 'Capture started without calibration.');
sensor = sensorSessionReducer(sensor, sensorSessionActions.calibrationStarted());
sensor = sensorSessionReducer(sensor, sensorSessionActions.calibrationCompleted({ valid: true, quality: 0.95, rejectionReasons: [] }));
sensor = sensorSessionReducer(sensor, sensorSessionActions.sensorSetStarted());
assert(sensor.status === 'CAPTURING', 'Valid calibration did not allow capture.');

const metrics: SensorSetMetrics = {
  schemaVersion: 1, pipelineVersion: 'phase6-fixture', source: 'mobile-imu', exerciseId: 'machine-chest-press',
  equipment: 'weight-stack', exerciseProfileVersion: 'rep-profile-v1', placementProfileId: 'phone-armband',
  detectedCandidates: 5, acceptedReps: 4, rejectedCandidates: 1, reps: [], meanConcentricVelocityMps: 0.5,
  fastestRepVelocityMps: 0.6, slowestRepVelocityMps: 0.4, velocityLossPercent: 10, meanRom: 0.3,
  romConsistency: 0.05, tempoConsistency: 0.08, consistencyRepCount: 4, enteredWeightKg: 50,
  effectiveVolumeKg: 200, confirmedVolumeKg: 200, confidence: 0.9, validForProgression: true, invalidationReasons: [],
};
sensor = sensorSessionReducer(sensor, sensorSessionActions.sensorSetProcessing());
sensor = sensorSessionReducer(sensor, sensorSessionActions.sensorSetProcessed(metrics));
sensor = sensorSessionReducer(sensor, sensorSessionActions.sensorRepCountCorrected(5));
assert(sensor.status === 'REVIEW_REQUIRED' && sensor.confirmedRepCount === 5, 'Review correction failed.');
assert(!JSON.stringify(sensor).includes('sensorTimestampMs'), 'High-frequency raw samples entered Redux state.');

let workout = activeWorkoutReducer(undefined, startWorkout({
  id: 'workout-1', date: '2026-06-22', startTime: 'now', endTime: null, durationSeconds: 0,
  workoutGroupId: 'group-1', groupLabel: 'Test', isCompleted: false,
  exercises: [{ id: target.exerciseId, exerciseId: target.profileId, name: 'Chest press', sets: [{ id: target.setId, setNumber: 1, weight: 50, reps: null, isCompleted: false }] }],
}));
workout = activeWorkoutReducer(workout, saveSensorSetResult({ exerciseId: target.exerciseId, setId: target.setId, confirmedReps: 5, metrics }));
const saved = workout.currentSession?.exercises[0].sets[0];
assert(saved?.reps === 5 && saved.sensorDetectedReps === 4 && saved.repSource === 'sensor-corrected', 'Corrected result lost sensor provenance.');
assert(saved?.sensorMetrics?.schemaVersion === 1 && saved.isCompleted, 'Versioned metrics were not persisted on the completed set.');
console.log('Phase 6 verification passed: guarded lifecycle, review correction, provenance persistence, and raw-sample isolation.');
