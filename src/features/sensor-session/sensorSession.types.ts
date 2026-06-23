import type { SensorSetMetrics } from '../../sensors/types/metrics.types';
import type { CalibrationRejectionReason } from '../../sensors/types/calibration.types';

export type SensorSessionStatus =
  | 'IDLE' | 'PREPARING' | 'CALIBRATING' | 'READY' | 'CAPTURING'
  | 'PROCESSING' | 'REVIEW_REQUIRED' | 'ACCEPTED' | 'SAVED'
  | 'INTERRUPTED' | 'MANUAL_FALLBACK';

export interface SensorSetTarget {
  exerciseId: string;
  setId: string;
  profileId: string;
  placementProfileId: string;
  enteredWeightKg: number | null;
  setType: 'warmup' | 'working' | 'drop' | 'failure';
}

export interface SensorSessionState {
  status: SensorSessionStatus;
  target: SensorSetTarget | null;
  acceptedRepCount: number;
  calibrationQuality: number | null;
  calibrationRejectionReasons: CalibrationRejectionReason[];
  warnings: string[];
  metrics: SensorSetMetrics | null;
  confirmedRepCount: number | null;
  interruptionReason: string | null;
}
