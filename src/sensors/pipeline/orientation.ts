import { CalibrationResult, Quaternion } from '../types/calibration.types';
import { ResampledImuSample } from '../types/processedSample.types';
import { eulerToQuaternion } from './vectorMath';

export interface OrientationEstimate { quaternion?: Quaternion; confidence: number }
export interface OrientationEstimator {
  reset(calibration: CalibrationResult): void;
  update(sample: ResampledImuSample): OrientationEstimate;
}

export class PlatformOrientationEstimator implements OrientationEstimator {
  private fallback?: Quaternion;
  reset(calibration: CalibrationResult): void { this.fallback = calibration.initialOrientation; }
  update(sample: ResampledImuSample): OrientationEstimate {
    if (sample.orientation) {
      return { quaternion: eulerToQuaternion(sample.orientation.alpha, sample.orientation.beta, sample.orientation.gamma), confidence: 1 };
    }
    return { quaternion: this.fallback, confidence: this.fallback ? 0.4 : 0 };
  }
}
