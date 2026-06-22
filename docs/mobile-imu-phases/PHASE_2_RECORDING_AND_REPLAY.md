# Phase 2: Recording and Replay

## Objective

Create a versioned recording format and deterministic replay system so every algorithm change can be tested against the same raw motion sessions.

## Why this phase comes before filtering

Without raw recordings, filter and threshold changes can only be evaluated during live workouts. That makes comparison slow, inconsistent, and vulnerable to confirmation bias. Recorded fixtures allow one input to be processed repeatedly and become the basis for regression testing when the Bluetooth sensor replaces the phone.

## Entry conditions

- Phase 1 emits normalized `RawImuSample` objects.
- Sampling diagnostics are available.
- Device and app metadata can be read.

## Exit outcome

The app can record a session with metadata and annotations, persist or export it, load it later, and replay identical samples using original or accelerated timing.

## Proposed files

```text
src/sensors/recording/
|-- SensorRecorder.ts
|-- SensorReplay.ts
|-- recordingCodec.ts
|-- recordingStorage.ts
|-- recordingValidation.ts
`-- recordingMigration.ts

src/sensors/types/
`-- recording.types.ts

src/screens/developer/
`-- RecordingsScreen.tsx
```

## Recording schema

```ts
interface SensorRecording {
  schemaVersion: 1;
  recordingId: string;
  createdAt: string;
  finalizedAt: string | null;

  metadata: SensorRecordingMetadata;
  samples: RawImuSample[];
  annotations: RecordingAnnotation[];
  acquisitionSummary: SamplingSnapshot;
  integrity: RecordingIntegrity;
}

interface SensorRecordingMetadata {
  appVersion: string;
  pipelineVersion: string;
  phoneModel: string;
  operatingSystem: string;
  operatingSystemVersion?: string;
  source: SensorSource;

  requestedIntervalMs: number;
  observedRateHz?: number;

  exerciseId?: string;
  exerciseName?: string;
  equipment?: string;
  enteredWeightKg?: number;
  setType?: 'noise' | 'warmup' | 'working' | 'drop' | 'failure' | 'negative-test';

  placementDescription: string;
  phoneOrientation: string;
  testerNotes?: string;
}
```

## Annotation model

Annotations provide ground truth without changing raw samples.

```ts
type RecordingAnnotation =
  | {
      type: 'rep-marker';
      timestampMs: number;
      label?: string;
    }
  | {
      type: 'rep-window';
      startedAtMs: number;
      completedAtMs: number;
      quality: 'full' | 'partial' | 'assisted' | 'invalid';
      label?: string;
    }
  | {
      type: 'event';
      timestampMs: number;
      event: 'rack' | 'unrack' | 'impact' | 'walk' | 'mount-shift' | 'pause' | 'weight-change';
      label?: string;
    };
```

Annotations may be created live with a button or added later from synchronized video. Preserve annotation author and update time if collaborative labeling is added later.

## Recorder responsibilities

`SensorRecorder` must:

1. Start only after metadata validation.
2. Copy samples so later mutation cannot alter recordings.
3. Store samples in bounded batches instead of rewriting the entire file for every sample.
4. Track first and last sensor timestamps.
5. Track acquisition warnings.
6. Allow live annotations.
7. Finalize atomically.
8. Mark interrupted recordings as incomplete rather than valid.
9. Prevent two active recorders from consuming the same session accidentally.
10. Generate an integrity summary.

## Integrity model

```ts
interface RecordingIntegrity {
  complete: boolean;
  sampleCount: number;
  durationMs: number;
  firstTimestampMs: number | null;
  lastTimestampMs: number | null;
  duplicateTimestamps: number;
  backwardTimestamps: number;
  largeGaps: number;
  missingFieldSamples: number;
  checksum?: string;
  warnings: string[];
}
```

Incomplete recordings may still be valuable negative fixtures, but cannot be mislabeled as clean validation data.

## Storage strategy

For early development:

- Keep recording metadata in a small index.
- Store each recording separately.
- Avoid placing long raw arrays in AsyncStorage as one frequently rewritten value.
- Support JSON export for inspection.
- Consider JSON Lines or a compact binary format only after correctness is established.
- Provide deletion controls for developer recordings.

File naming recommendation:

```text
<date>_<exercise>_<device>_<recording-id>.imu.json
```

Do not include personal identifiers in filenames.

## Replay modes

```ts
type ReplayMode =
  | { kind: 'original-timing' }
  | { kind: 'speed'; multiplier: number }
  | { kind: 'step' }
  | { kind: 'immediate' };
```

- **Original timing:** reproduces the sensor intervals for UI behavior.
- **Accelerated timing:** useful for interactive tuning.
- **Step mode:** advances one sample/event at a time.
- **Immediate:** feeds the full session synchronously or in bounded chunks for automated tests.

Replay must emit samples through the same subscriber contract as a live adapter. Downstream pipeline code must not know whether input is live or recorded.

## Determinism requirements

Given:

- The same recording
- The same pipeline version
- The same configuration
- The same exercise and placement profile

The output must contain identical:

- Candidate boundaries
- Accepted/rejected decisions
- Rejection reasons
- Rep metrics within defined floating-point tolerance
- Set metrics
- Confidence breakdown

Random values, wall-clock decisions, and unversioned defaults are prohibited in signal processing.

## Dataset naming and classification

Organize recordings by purpose:

```text
datasets/
|-- stationary/
|-- impacts/
|-- walking/
|-- full-reps/
|-- partial-reps/
|-- tempo-variants/
|-- placement-shifts/
`-- sampling-failures/
```

Recordings committed to tests should be small, anonymized, documented, and reviewed. Large research datasets should live outside the main Git repository or use suitable artifact storage.

## Sensor Lab additions

- Recording metadata form
- Start/stop recording
- Live sample count and duration
- Manual rep marker
- Event annotation menu
- Interrupted-recording warning
- Recording list
- Replay speed selector
- Export/delete controls

## Unit tests

- Start/finalize lifecycle
- Cannot start with invalid metadata
- Sample order is preserved
- Mutation after recording does not alter stored samples
- Live annotation timestamps are stored correctly
- Interrupted recording is marked incomplete
- Encode/decode round trip
- Invalid schema is rejected
- Schema migration entry point is exercised
- Immediate replay preserves order
- Original-timing replay respects relative intervals within tolerance
- Replay cancellation releases timers/subscribers

## Integration tests

1. Record 30 seconds of stationary data.
2. Export and re-import it.
3. Compare every sample and metadata field.
4. Replay it twice in immediate mode.
5. Confirm both runs emit the same samples.
6. Cancel replay halfway and confirm cleanup.
7. Force-close during recording and verify recovery marks it incomplete.

## Initial dataset campaign

Before Phase 3 tuning, capture:

- Stationary phone on a table: 60 seconds per device
- Stationary phone on mounted equipment: 60 seconds
- Phone rotated slowly across each axis
- Five isolated taps/impacts
- Walking with the phone
- Rack/unrack movements without reps
- At least three short controlled sets

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Recordings become too large | Batch storage and define retention limits |
| Schema changes break fixtures | Version schemas and implement explicit migrations |
| Live annotations are inaccurate | Support later video-based annotation |
| Replay behaves differently from live input | Reuse the `SensorAdapter` subscriber contract |
| Raw data contains sensitive context | Store motion and minimal metadata only; document retention |

## Deliverables

- Versioned recording schema
- Recorder and storage implementation
- Replay adapter with four modes
- Recording validation and integrity reporting
- Sensor Lab recording/replay UI
- Initial raw dataset
- Determinism tests

## Completion gate

Phase 2 is complete when:

- A live session can be recorded, finalized, exported, imported, and replayed.
- Interrupted sessions are distinguishable from complete sessions.
- Two immediate replays emit identical ordered samples.
- Recordings carry device, exercise, placement, timing, and pipeline metadata.
- Initial positive and negative datasets exist for Phase 3.

