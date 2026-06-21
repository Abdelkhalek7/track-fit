import { Vector3 } from './sensor.types';

export interface Quaternion { w: number; x: number; y: number; z: number }

export type CalibrationRejectionReason =
  | 'INSUFFICIENT_DURATION'
  | 'INSUFFICIENT_SAMPLES'
  | 'LOW_SAMPLE_RATE'
  | 'EXCESSIVE_ACCELERATION_NOISE'
  | 'EXCESSIVE_GYROSCOPE_NOISE'
  | 'EXCESSIVE_ACCELERATION_BIAS'
  | 'EXCESSIVE_GYROSCOPE_BIAS'
  | 'IMPLAUSIBLE_GRAVITY'
  | 'IRREGULAR_TIMESTAMPS'
  | 'INVALID_TIMESTAMPS'
  | 'AMBIGUOUS_MOVEMENT_AXIS';

export interface CalibrationResult {
  schemaVersion: 1;
  startedAtMs: number;
  completedAtMs: number;
  sampleCount: number;
  observedRateHz: number;
  accelerometerBias: Vector3;
  gyroscopeBias: Vector3;
  gravityVector: Vector3;
  initialOrientation?: Quaternion;
  accelerationNoiseMad: Vector3;
  gyroscopeNoiseMad: Vector3;
  timestampJitterMs: number;
  movementAxis?: Vector3;
  axisConfidence?: number;
  quality: number;
  valid: boolean;
  rejectionReasons: CalibrationRejectionReason[];
}
