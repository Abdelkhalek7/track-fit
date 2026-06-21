export type SensorSource = 'mobile-imu' | 'bluetooth-imu';

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface RawImuSample {
  schemaVersion: 1;
  source: SensorSource;
  sequence?: number;
  sensorTimestampMs: number;
  receivedTimestampMs: number;
  acceleration: Vector3;
  accelerationIncludingGravity?: Vector3;
  rotationRate: Vector3;
  orientation?: { alpha: number; beta: number; gamma: number };
}

export interface SensorStartOptions {
  requestedIntervalMs: number;
}

export interface SensorSubscription {
  unsubscribe(): void;
}

export type AcquisitionState =
  | 'UNAVAILABLE'
  | 'PERMISSION_REQUIRED'
  | 'READY'
  | 'STARTING'
  | 'STREAMING'
  | 'PAUSED'
  | 'ERROR'
  | 'STOPPED';

export type SensorErrorCode =
  | 'UNAVAILABLE'
  | 'PERMISSION_DENIED'
  | 'INVALID_TRANSITION'
  | 'START_FAILED';

export interface SensorLifecycleEvent {
  state: AcquisitionState;
  error?: { code: SensorErrorCode; message: string; cause?: unknown };
}
