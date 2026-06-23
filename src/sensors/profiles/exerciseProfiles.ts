import { ExerciseSensorProfile } from '../types/segmentation.types';

const base: Omit<ExerciseSensorProfile, 'exerciseId' | 'equipment' | 'phaseOrder'> = {
  version: 'rep-profile-v1', movementModel: 'translation', minRepDurationMs: 500,
  maxRepDurationMs: 8000, minPhaseDurationMs: 180, maxPauseDurationMs: 1500,
  refractoryPeriodMs: 300, motionStartDurationMs: 80, motionStopDurationMs: 100,
  minimumAmplitude: 0.12, maximumOffAxisRatio: 1.2, returnToBaselineTolerance: 0.1,
  placementShiftDegrees: 18, minimumConfidence: 0.62,
  thresholdMultipliers: { motionStartMad: 6, motionStopMad: 3, turnaroundMad: 2 },
};

export const EXERCISE_SENSOR_PROFILES: Record<string, ExerciseSensorProfile> = {
  'machine-chest-press': { ...base, exerciseId: 'machine-chest-press', equipment: 'weight-stack', phaseOrder: 'eccentric-first' },
  'smith-squat': { ...base, exerciseId: 'smith-squat', equipment: 'smith-machine', phaseOrder: 'eccentric-first', minimumAmplitude: 0.18 },
  'barbell-curl': { ...base, exerciseId: 'barbell-curl', equipment: 'barbell', phaseOrder: 'concentric-first', movementModel: 'rotation', minimumAmplitude: 0.1 },
};

export const getExerciseSensorProfile = (exerciseId: string): ExerciseSensorProfile | undefined => EXERCISE_SENSOR_PROFILES[exerciseId];
