# Phase 8: Bluetooth Migration Readiness

## Objective

Prove that the processing pipeline is independent of the phone sensor and define the exact contract, transport diagnostics, and hardware information needed to integrate the production Bluetooth IMU by replacing only the input adapter.

## Entry conditions

- The phone adapter, replay adapter, and complete pipeline share typed contracts.
- Validated profile versions and regression fixtures exist.
- No signal-processing module imports `expo-sensors`.

## Exit outcome

A simulated Bluetooth adapter can stream packetized samples—with loss, jitter, duplicates, reconnection, and clock rollover—through the unchanged pipeline and produce expected results.

## Architectural boundary

```text
Native/BLE transport responsibilities:
  scan, permission, connect, discover, subscribe,
  decode, sequence, timestamp, transport quality

Shared pipeline responsibilities:
  validate motion values, resample, calibrate,
  filter, segment, calculate, score confidence
```

Transport-specific error handling must not leak into filtering as ad hoc conditions.

## Frozen adapter contract

Review and freeze:

```ts
interface SensorAdapter {
  readonly source: SensorSource;
  isAvailable(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
  start(options: SensorStartOptions): Promise<void>;
  subscribe(listener: (sample: RawImuSample) => void): SensorSubscription;
  stop(): Promise<void>;
}
```

Add optional transport diagnostics through a separate channel:

```ts
interface SensorTransportEvent {
  timestampMs: number;
  type:
    | 'scanning'
    | 'device-found'
    | 'connecting'
    | 'connected'
    | 'subscribed'
    | 'packet-gap'
    | 'duplicate-packet'
    | 'clock-reset'
    | 'disconnected'
    | 'reconnecting'
    | 'battery-low'
    | 'firmware-mismatch';
  details?: Record<string, unknown>;
}
```

## Hardware information required

Before implementing the real adapter, obtain:

- IMU model and configured measurement ranges
- Firmware versioning scheme
- Sampling rate and whether it is fixed/configurable
- Accelerometer units, range, scale, and endianness
- Gyroscope units, range, scale, and endianness
- Sensor coordinate convention
- On-device filtering configuration
- GATT service UUIDs
- Notification characteristic UUIDs
- Control/configuration characteristic UUIDs
- Battery and firmware-update characteristics
- Packet layout
- Sequence counter width
- Timestamp resolution and rollover behavior
- CRC/checksum behavior
- Samples per notification
- MTU expectations
- Device identity/advertisement data
- Reconnection and buffering behavior

## Recommended packet content

At minimum, each logical sample should provide:

```text
protocol version
device/session identifier
sequence number
sensor timestamp
accel X/Y/Z
gyro X/Y/Z
status flags
```

Useful additions:

- Battery level
- Temperature
- Saturation flags
- Calibration state
- Samples-per-packet count
- CRC

Phone receipt time is added by the adapter but does not replace the sensor timestamp.

## Packet decoder

Implement the decoder as a pure function independent of BLE APIs:

```ts
interface DecodedSensorPacket {
  protocolVersion: number;
  sequence: number;
  sensorTimestampTicks: number;
  samples: DecodedImuSample[];
  status: SensorPacketStatus;
}

function decodePacket(bytes: Uint8Array): DecodedSensorPacket;
```

Tests must cover:

- Valid packets
- Minimum/maximum signed values
- Endianness
- Wrong length
- Unsupported protocol
- Bad CRC
- Multiple samples per packet
- Truncated packet
- Sequence and timestamp rollover

## Sensor clock mapping

Maintain a mapping between sensor time and phone monotonic time.

Requirements:

- Unwrap timestamp rollover
- Detect clock reset
- Preserve sensor intervals through network jitter
- Estimate phone/sensor offset for UI timing
- Start a new timing epoch after firmware reset/reconnect when required

Never calculate motion timing from notification arrival intervals when sensor timestamps are available.

## Transport-quality accounting

Track:

- Expected and received packets
- Packet loss
- Duplicate packets
- Out-of-order packets
- Reordered packets
- CRC failures
- Notifications per second
- Samples per second
- Reconnection count
- Longest gap
- RSSI snapshots, if useful
- Battery level

Map transport problems into sample discontinuities and confidence inputs.

## BLE lifecycle design

```text
UNAVAILABLE
PERMISSION_REQUIRED
BLUETOOTH_OFF
READY
SCANNING
CONNECTING
DISCOVERING
SUBSCRIBING
STREAMING
RECONNECTING
ERROR
STOPPED
```

Expected behavior:

- Scan by known service/identity, not name alone.
- Stop scanning once the intended device is selected.
- Discover services/characteristics after each connection as required.
- Monitor disconnection explicitly.
- Cancel subscriptions during cleanup.
- Bound automatic reconnect attempts.
- Never merge samples from two devices into one set.
- Require recalibration after reconnect unless continuity is proven.

## Simulated Bluetooth adapter

Before hardware arrives, wrap recordings into simulated packets:

- Bundle multiple samples per notification.
- Add configurable arrival jitter.
- Drop selected packets.
- Duplicate packets.
- Reorder within a bounded window.
- Simulate disconnect/reconnect.
- Simulate sequence rollover.
- Simulate sensor-clock reset.
- Simulate battery-low and firmware mismatch events.

The adapter decodes these packets and emits standard `RawImuSample` objects.

## Equivalence tests

For a clean fixture:

```text
ReplayAdapter(raw samples) -> pipeline -> result A
SimulatedBleAdapter(packetized samples) -> pipeline -> result B
```

`A` and `B` must match within numeric tolerance.

For lossy fixtures, expected differences must be limited to documented confidence reductions, discontinuities, or rejected reps.

## Expo/native preparation

When actual BLE work begins:

- Add an Expo-compatible BLE library and config plugin.
- Build a custom development client; browser and standard Expo Go are not production BLE targets.
- Configure Android scan/connect permissions.
- Configure iOS Bluetooth usage descriptions.
- Decide whether background BLE is required; foreground-only is simpler and recommended initially.
- Add native transport logs for debugging.

No BLE package should be added merely to complete this documentation phase unless hardware integration is starting.

## Firmware collaboration recommendations

Prefer firmware that:

- Samples at a stable configured rate
- Timestamps at acquisition time
- Batches samples efficiently
- Includes sequence numbers and protocol version
- Reports saturation/status
- Supports controlled start/stop streaming
- Provides device and firmware identity
- Buffers a short interval during transient BLE congestion when feasible
- Exposes battery level
- Supports test packets or a known-motion diagnostic mode

## Security and identity

- Connect only to expected service UUIDs and validated device identity.
- Do not trust advertised names alone.
- Define whether pairing/bonding is required.
- Prevent cross-connection to a nearby athlete's device.
- Do not include sensitive workout/user data in sensor advertisements.
- Version firmware/protocol compatibility explicitly.

## Tests

- Packet decoder fixtures
- Sequence loss/duplicate/reordering
- Timestamp rollover/reset
- Multi-sample packet expansion
- Clean adapter equivalence
- Lossy transport confidence reduction
- Disconnect mid-idle
- Disconnect mid-rep
- Reconnect and calibration requirement
- Wrong device/protocol rejection
- Cleanup with active notification subscription

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Firmware omits timestamps | Require protocol change; arrival timing is insufficient |
| Phone and sensor units differ | Normalize in adapter with decoder tests |
| BLE loss becomes fake smooth motion | Convert gaps into discontinuities; bounded interpolation only |
| Nearby sensors are confused | Validate service and device identity |
| Pipeline contains phone assumptions | Equivalence tests and dependency boundary checks |

## Deliverables

- Frozen sensor and transport contracts
- Hardware/protocol information checklist
- Pure packet decoder specification
- Sensor clock mapping design
- Simulated Bluetooth adapter
- Transport-fault fixture suite
- Adapter equivalence tests
- Native BLE integration checklist

## Completion gate

Phase 8 is complete when:

- No processing module imports the phone sensor API.
- Clean replay and simulated BLE inputs produce equivalent output.
- Packet loss, duplicates, reordering, reset, and reconnect are tested.
- Required hardware/protocol information is documented.
- Real hardware integration can begin by implementing the BLE adapter and decoder without redesigning the signal pipeline.

