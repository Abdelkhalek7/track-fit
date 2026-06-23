import { CalibrationResult } from '../types/calibration.types';
import { ProcessedImuSample } from '../types/processedSample.types';
import { ExerciseSensorProfile, RepCandidate } from '../types/segmentation.types';
import { createAdaptiveThresholds } from './adaptiveThresholds';
import { RepStateMachine } from './repStateMachine';

export function segmentRepetitions(samples: ProcessedImuSample[], profile: ExerciseSensorProfile, calibration: CalibrationResult): RepCandidate[] {
  const noiseVector = profile.movementModel === 'rotation' ? calibration.gyroscopeNoiseMad : calibration.accelerationNoiseMad;
  const noiseMad = Math.hypot(noiseVector.x, noiseVector.y, noiseVector.z);
  const detector = new RepStateMachine(profile, createAdaptiveThresholds(noiseMad, profile), calibration.quality, calibration.initialOrientation);
  const output = samples.flatMap((sample) => detector.update(sample));
  const lastTimestamp = samples.at(-1)?.timestampMs;
  if (lastTimestamp !== undefined) output.push(...detector.stop(lastTimestamp));
  return output;
}
