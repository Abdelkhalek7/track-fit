import { AdaptiveThresholds, ExerciseSensorProfile } from '../types/segmentation.types';

export function createAdaptiveThresholds(noiseMad: number, profile: ExerciseSensorProfile): AdaptiveThresholds {
  const noise = Math.max(0.005, Math.min(0.5, Math.abs(noiseMad)));
  const stop = Math.max(0.02, Math.min(0.8, noise * profile.thresholdMultipliers.motionStopMad));
  return {
    motionStart: Math.max(stop * 1.5, Math.min(1.5, noise * profile.thresholdMultipliers.motionStartMad)),
    motionStop: stop,
    turnaround: Math.max(0.01, Math.min(stop, noise * profile.thresholdMultipliers.turnaroundMad)),
  };
}
