import { ExerciseSensorProfile } from '../types/segmentation.types';

export function validateExerciseProfile(profile: ExerciseSensorProfile): string[] {
  const errors: string[] = [];
  if (!profile.version || !profile.exerciseId) errors.push('Profile identity and version are required.');
  if (profile.minRepDurationMs >= profile.maxRepDurationMs) errors.push('Minimum rep duration must be below maximum duration.');
  if (profile.motionStartDurationMs <= 0 || profile.motionStopDurationMs <= 0) errors.push('Sustain durations must be positive.');
  if (profile.thresholdMultipliers.motionStartMad <= profile.thresholdMultipliers.motionStopMad) errors.push('Start threshold multiplier must exceed stop multiplier.');
  if (profile.minimumAmplitude <= profile.returnToBaselineTolerance) errors.push('Minimum amplitude must exceed baseline tolerance.');
  if (profile.minimumConfidence < 0 || profile.minimumConfidence > 1) errors.push('Minimum confidence must be between zero and one.');
  return errors;
}
