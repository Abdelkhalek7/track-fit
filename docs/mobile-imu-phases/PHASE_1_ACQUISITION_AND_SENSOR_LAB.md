# Phase 1: Acquisition and Sensor Lab

## Objective

Create a reliable phone IMU input adapter and a developer-facing Sensor Lab that makes acquisition quality visible before filtering or repetition logic is introduced.

## Entry conditions

- The application runs on a physical Android or iOS phone.
- A safe, rigid mounting method is available for stationary tests.
- Expo SDK and package installation are working.

## Exit outcome

The app can request motion permission, stream synchronized motion samples, measure the observed sample rate, display live values without overwhelming React, and stop cleanly under all expected lifecycle paths.

## Dependencies and configuration

Install the SDK-compatible version of `expo-sensors` using Expo's package installer.

Configure:

- iOS motion usage description
- Sensor availability checks
- Runtime permission handling
- Foreground-only prototype behavior
- Requested 10 ms update interval

The requested interval is a target. The adapter must measure and report the actual interval distribution.

## Proposed files

```text
src/sensors/
|-- adapters/
|   |-- SensorAdapter.ts
|   `-- MobileImuAdapter.ts
|-- types/
|   `-- sensor.types.ts
|-- diagnostics/
|   `-- SamplingDiagnostics.ts
`-- constants.ts

src/screens/developer/
`-- SensorLabScreen.tsx

src/hooks/
`-- useMobileImu.ts
```

## Data contracts

```ts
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
  orientation?: {
    alpha: number;
    beta: number;
    gamma: number;
  };
}

export interface SensorStartOptions {
  requestedIntervalMs: number;
}

export interface SensorSubscription {
  unsubscribe(): void;
}

export interface SensorAdapter {
  readonly source: SensorSource;
  isAvailable(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
  start(options: SensorStartOptions): Promise<void>;
  subscribe(listener: (sample: RawImuSample) => void): SensorSubscription;
  stop(): Promise<void>;
}
```

Normalize units at the adapter boundary and document them. Do not allow platform-dependent units to leak into downstream processing.

## Mobile adapter behavior

`MobileImuAdapter` should:

1. Check `DeviceMotion.isAvailableAsync()`.
2. Request permission from a user interaction when required.
3. Configure the requested interval.
4. Create only one native subscription.
5. Convert timestamps into milliseconds.
6. Convert missing optional values into `undefined`, not zeros.
7. Add receipt time using a monotonic clock where available.
8. Fan samples out to internal subscribers.
9. Stop and remove the native subscription idempotently.
10. Report lifecycle errors through typed events rather than console text alone.

## Acquisition state machine

```text
UNAVAILABLE
PERMISSION_REQUIRED
READY
STARTING
STREAMING
PAUSED
ERROR
STOPPED
```

Invalid transitions should be rejected. Repeated `start()` or `stop()` calls must not create duplicate subscriptions or throw cleanup errors.

## Sampling diagnostics

Maintain a rolling window containing:

- Samples received
- Mean interval
- Median interval
- Minimum and maximum interval
- Interval standard deviation
- Approximate p95 interval
- Observed sample rate
- Backward timestamps
- Duplicate timestamps
- Callback lag: receipt timestamp minus sensor timestamp, when clocks are comparable

Do not calculate diagnostics in React component render paths. Update a bounded diagnostic snapshot approximately 4-10 times per second.

```ts
interface SamplingSnapshot {
  windowStartedAtMs: number;
  sampleCount: number;
  observedRateHz: number;
  meanIntervalMs: number;
  medianIntervalMs: number;
  p95IntervalMs: number;
  minIntervalMs: number;
  maxIntervalMs: number;
  duplicateTimestamps: number;
  backwardTimestamps: number;
  missingFields: number;
}
```

## Sensor Lab UI

### Controls

- Check availability
- Request permission
- Start stream
- Stop stream
- Requested interval selector: 10, 20, or 50 ms
- Clear diagnostics
- Phone orientation/placement note

### Status

- Current acquisition state
- Permission state
- Requested and observed sampling rate
- Time since last sample
- Sample count
- Lifecycle warning

### Live values

- Acceleration X/Y/Z
- Acceleration including gravity X/Y/Z
- Rotation X/Y/Z
- Orientation values
- Acceleration magnitude for diagnostics only

Throttle visible values. The acquisition layer may receive 100 samples per second, but the screen does not need to render 100 times per second.

## App lifecycle handling

For the prototype:

- Entering the background pauses or stops capture.
- Returning to the foreground does not silently resume an active set.
- The UI informs the tester that a new stream or calibration is required.
- Screen unmount always removes subscriptions.
- Fast Refresh must not leave orphaned listeners.

## Unit tests

- Timestamp conversion
- Optional-field normalization
- Multiple subscribers share one native listener
- Repeated start is safe
- Repeated stop is safe
- Subscriber removal does not affect remaining subscribers
- Missing sensor values do not become valid zeros
- Diagnostic rate calculation with regular samples
- Diagnostic rate calculation with jitter
- Duplicate and backward timestamp counting

## Device tests

1. Start and stop the stream ten times.
2. Navigate away while streaming.
3. Background and foreground the app.
4. Deny and later grant permission.
5. Rotate the phone through each axis.
6. Leave the phone stationary for at least one minute.
7. Test requested 10, 20, and 50 ms intervals.
8. Confirm no visible UI lockups or unbounded memory growth.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Requested rate differs from delivered rate | Always calculate observed timing |
| React renders cannot keep up | Keep samples outside component state and throttle snapshots |
| Platform fields differ | Normalize at the adapter boundary |
| Listener leaks during navigation or refresh | Idempotent lifecycle methods and cleanup tests |
| Browser appears to work inconsistently | Validate on native physical devices; web is not an acceptance target |

## Deliverables

- `expo-sensors` configuration
- Typed sensor contracts
- Working `MobileImuAdapter`
- Sampling diagnostics module
- Sensor Lab acquisition panel
- Unit tests and a short device-test report

## Completion gate

Phase 1 is complete when:

- Streaming works on at least one Android and one iOS physical phone, when available.
- Observed sampling statistics are visible.
- No duplicate subscriptions remain after lifecycle tests.
- One minute of stationary capture has no unexplained stream termination.
- Raw samples can be handed to a callback without involving Redux.
- Downstream code can depend on `SensorAdapter` without importing `expo-sensors`.

