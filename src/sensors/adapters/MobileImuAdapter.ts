import { DeviceMotion, DeviceMotionMeasurement } from 'expo-sensors';
import { Platform } from 'react-native';
import { SensorAdapter } from './SensorAdapter';
import { AcquisitionState, RawImuSample, SensorErrorCode, SensorLifecycleEvent, SensorStartOptions, SensorSubscription, Vector3 } from '../types/sensor.types';

const monotonicNow = () => globalThis.performance?.now?.() ?? Date.now();
const vector = (value: { x: number; y: number; z: number } | null | undefined): Vector3 | undefined =>
  value ? { x: value.x, y: value.y, z: value.z } : undefined;

export class MobileImuAdapter implements SensorAdapter {
  readonly source = 'mobile-imu' as const;
  private state: AcquisitionState = 'STOPPED';
  private nativeSubscription?: { remove(): void };
  private listeners = new Set<(sample: RawImuSample) => void>();
  private lifecycleListeners = new Set<(event: SensorLifecycleEvent) => void>();
  private sequence = 0;

  getState(): AcquisitionState { return this.state; }

  async isAvailable(): Promise<boolean> {
    if (this.nativeSubscription) return true;
    const available = await DeviceMotion.isAvailableAsync();
    this.transition(available ? 'READY' : 'UNAVAILABLE');
    return available;
  }

  async requestPermission(): Promise<boolean> {
    if (this.nativeSubscription) return true;
    // Android permits raw accelerometer/gyroscope access without a runtime
    // permission. Expo Go may report Activity Recognition as denied even
    // though DeviceMotion can stream, so do not block acquisition on it.
    if (Platform.OS === 'android') {
      this.transition('READY');
      return true;
    }
    const response = await DeviceMotion.requestPermissionsAsync();
    const granted = response.granted;
    if (granted) {
      this.transition('READY');
    } else {
      this.state = 'PERMISSION_REQUIRED';
      const message = response.canAskAgain
        ? 'Physical activity permission is required. Tap Permission again or allow it in system settings.'
        : 'Android will not show the permission prompt again. Open Settings and allow Physical activity for Expo Go.';
      this.lifecycleListeners.forEach((listener) => listener({
        state: 'PERMISSION_REQUIRED',
        error: { code: 'PERMISSION_DENIED', message },
      }));
    }
    return granted;
  }

  async start(options: SensorStartOptions): Promise<void> {
    if (this.nativeSubscription) return;
    if (!['READY', 'STOPPED', 'PAUSED'].includes(this.state)) {
      this.fail('INVALID_TRANSITION', `Cannot start from ${this.state}`);
      return;
    }
    this.transition('STARTING');
    try {
      if (!(await DeviceMotion.isAvailableAsync())) {
        this.fail('UNAVAILABLE', 'Device motion is not available on this device.');
        return;
      }
      if (Platform.OS !== 'android') {
        const permission = await DeviceMotion.getPermissionsAsync();
        if (!permission.granted) {
          this.transition('PERMISSION_REQUIRED');
          return;
        }
      }
      DeviceMotion.setUpdateInterval(options.requestedIntervalMs);
      this.sequence = 0;
      this.nativeSubscription = DeviceMotion.addListener((measurement) => this.emit(measurement));
      this.transition('STREAMING');
    } catch (cause) {
      this.fail('START_FAILED', 'Unable to start device motion.', cause);
    }
  }

  subscribe(listener: (sample: RawImuSample) => void): SensorSubscription {
    this.listeners.add(listener);
    return { unsubscribe: () => this.listeners.delete(listener) };
  }

  subscribeToLifecycle(listener: (event: SensorLifecycleEvent) => void): SensorSubscription {
    this.lifecycleListeners.add(listener);
    listener({ state: this.state });
    return { unsubscribe: () => this.lifecycleListeners.delete(listener) };
  }

  async stop(): Promise<void> {
    this.nativeSubscription?.remove();
    this.nativeSubscription = undefined;
    this.transition('STOPPED');
  }

  private emit(measurement: DeviceMotionMeasurement): void {
    const acceleration = vector(measurement.acceleration);
    const gravity = vector(measurement.accelerationIncludingGravity);
    const rotation = measurement.rotationRate;
    if (!acceleration || !rotation) return;
    const timestampSeconds = measurement.acceleration?.timestamp
      ?? measurement.rotationRate?.timestamp
      ?? measurement.accelerationIncludingGravity?.timestamp;
    const sample: RawImuSample = {
      schemaVersion: 1,
      source: this.source,
      sequence: this.sequence++,
      sensorTimestampMs: typeof timestampSeconds === 'number' ? timestampSeconds * 1000 : monotonicNow(),
      receivedTimestampMs: monotonicNow(),
      acceleration,
      accelerationIncludingGravity: gravity,
      rotationRate: { x: rotation.alpha, y: rotation.beta, z: rotation.gamma },
      orientation: measurement.rotation
        ? { alpha: measurement.rotation.alpha, beta: measurement.rotation.beta, gamma: measurement.rotation.gamma }
        : undefined,
    };
    this.listeners.forEach((listener) => listener(sample));
  }

  private transition(state: AcquisitionState): void {
    this.state = state;
    this.lifecycleListeners.forEach((listener) => listener({ state }));
  }

  private fail(code: SensorErrorCode, message: string, cause?: unknown): void {
    this.state = 'ERROR';
    this.lifecycleListeners.forEach((listener) => listener({ state: 'ERROR', error: { code, message, cause } }));
  }
}

export const mobileImuAdapter = new MobileImuAdapter();
