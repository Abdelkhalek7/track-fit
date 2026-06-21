import { Quaternion } from './calibration.types';
import { RawImuSample, SensorSource, Vector3 } from './sensor.types';

export type SensorWarning =
  | 'NON_FINITE_VALUE'
  | 'ACCELERATION_OUT_OF_RANGE'
  | 'ROTATION_OUT_OF_RANGE'
  | 'ORIENTATION_OUT_OF_RANGE'
  | 'DUPLICATE_TIMESTAMP'
  | 'BACKWARD_TIMESTAMP'
  | 'SHORT_GAP'
  | 'LARGE_GAP'
  | 'INTERPOLATED'
  | 'SPIKE_REPLACED'
  | 'CORRUPT_SPIKE_INTERVAL';

export interface ValidatedImuSample extends RawImuSample {
  deltaTimeMs: number | null;
  valid: boolean;
  warnings: SensorWarning[];
  discontinuityBefore: boolean;
}

export interface ResampledImuSample extends RawImuSample {
  interpolated: boolean;
  sourceTimestampRange?: [number, number];
  discontinuityBefore: boolean;
  warnings: SensorWarning[];
}

export interface ProcessedImuSample {
  timestampMs: number;
  source: SensorSource;
  linearAccelerationWorld: Vector3;
  primaryAcceleration: number;
  primaryAccelerationForMetrics: number;
  offAxisAcceleration: number;
  rotationRate: Vector3;
  orientation?: Quaternion;
  interpolated: boolean;
  modifiedBySpikeFilter: boolean;
  discontinuityBefore: boolean;
  quality: number;
  warnings: SensorWarning[];
}
