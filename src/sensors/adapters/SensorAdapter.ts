import { RawImuSample, SensorLifecycleEvent, SensorSource, SensorStartOptions, SensorSubscription } from '../types/sensor.types';

export interface SensorAdapter {
  readonly source: SensorSource;
  isAvailable(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
  start(options: SensorStartOptions): Promise<void>;
  subscribe(listener: (sample: RawImuSample) => void): SensorSubscription;
  subscribeToLifecycle(listener: (event: SensorLifecycleEvent) => void): SensorSubscription;
  stop(): Promise<void>;
}
