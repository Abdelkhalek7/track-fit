# Phase 6: Workout Integration

## Objective

Integrate the validated sensor pipeline into FitSense active workout sets while retaining manual control, provenance, recovery behavior, and a clear separation between high-frequency processing and application state.

## Entry conditions

- The sensor pipeline produces versioned `SensorSetMetrics`.
- Rep/set confidence and progression invalidation are implemented.
- Recording/replay can reproduce a sensor-assisted set.
- The active workout flow is identified as the integration target.

## Repository-specific concern

The project currently contains multiple workout paths:

- Legacy sensor state in `workoutSlice`
- Active logging state in `activeWorkoutSlice`
- A separate persisted Zustand active workout store

Before integration, choose one authoritative active-session implementation. The recommended path is the Redux `activeWorkoutSlice` currently used by `ActiveWorkoutScreen`, then retire or isolate duplicate paths. Do not make the sensor write to one store while set completion writes to another.

## Exit outcome

An athlete can start a sensor-assisted set, see accepted reps, stop and review it, correct the result, save metrics into the set record, and continue manually if sensor data becomes unavailable.

## Proposed files

```text
src/features/sensor-session/
|-- sensorSessionSlice.ts
|-- sensorSessionSelectors.ts
|-- sensorSessionController.ts
`-- sensorSession.types.ts

src/hooks/
`-- useSensorSet.ts

src/components/workout/
|-- SensorSetControls.tsx
|-- LiveSensorRepCounter.tsx
|-- SensorQualityBadge.tsx
|-- SensorSetReview.tsx
`-- RepCorrectionControl.tsx
```

The high-frequency pipeline remains outside Redux. `sensorSessionSlice` stores only lifecycle state, current accepted count, warnings, and finalized summaries.

## Set record extension

```ts
interface SetRecord {
  id: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  isCompleted: boolean;

  setType?: 'warmup' | 'working' | 'drop' | 'failure';

  repSource?: 'manual' | 'sensor' | 'sensor-corrected';
  sensorDetectedReps?: number;
  manualRepOverride?: number;
  sensorMetrics?: SensorSetMetrics;
}
```

The final logged `reps` field remains simple for existing screens, but provenance fields explain how it was produced.

## Sensor session lifecycle

```text
IDLE
  -> PREPARING
  -> CALIBRATING
  -> READY
  -> CAPTURING
  -> PROCESSING
  -> REVIEW_REQUIRED
  -> ACCEPTED
  -> SAVED

Any active state
  -> INTERRUPTED
  -> MANUAL_FALLBACK or RETRY
```

### PREPARING

- Confirm physical device and safe mount.
- Confirm exercise, equipment, placement, load, and set type.
- Confirm the selected exercise has a supported profile.

### CALIBRATING

- Run stationary calibration.
- Optionally run movement-axis demonstration.
- Block capture when calibration is invalid.

### CAPTURING

- Stream samples to the in-memory pipeline.
- Record raw data in development mode.
- Dispatch only throttled lifecycle/count updates.
- Announce accepted reps optionally through audio/haptics.

### PROCESSING

- Finalize the current candidate.
- Calculate per-rep and set metrics.
- Determine confidence and progression eligibility.

### REVIEW_REQUIRED

- Show sensor count and rejected candidates.
- Allow correction.
- Explain low-confidence conditions.
- Do not mark the workout set completed automatically without the selected UX rule.

## Proposed actions

```ts
prepareSensorSet(payload)
calibrationStarted()
calibrationCompleted(result)
sensorSetStarted(payload)
sensorRepAccepted(summary)
sensorWarningRaised(warning)
sensorSetStopped()
sensorSetProcessed(metrics)
sensorRepCountCorrected(count)
sensorSetAccepted()
sensorSetDiscarded()
sensorSessionInterrupted(reason)
```

Persist only finalized metrics through the active workout reducer.

## `useSensorSet` responsibilities

The hook/controller should orchestrate:

- Adapter lifecycle
- Pipeline lifecycle
- Recorder lifecycle
- App lifecycle interruption
- Calibration
- Starting/stopping capture
- Throttled rep updates
- Final processing
- Cleanup on navigation or workout cancellation

It should not contain filtering or detection math.

## Active set UX

### Before capture

- `Use phone sensor` option
- Unsupported-exercise explanation
- Secure-mount confirmation
- Calibration quality
- Selected load and set type
- `Start set` action

### During capture

- Large accepted rep count
- Sensor state
- Quality warning, if required
- Elapsed set time
- Stop action
- Optional spoken rep count

Avoid showing rapidly changing raw metrics during a normal workout. Detailed signals remain in Sensor Lab.

### Review

Show:

- Detected candidates
- Accepted reps
- Rejected candidate count
- Final confirmed reps
- Mean velocity and velocity loss, if valid
- ROM and tempo consistency
- Overall and per-metric confidence
- Progression eligibility and reason

Controls:

- Accept result
- Increase/decrease confirmed rep count
- Switch to manual value
- Retry set
- Discard sensor data while keeping manual log

## Manual correction rules

- Preserve `sensorDetectedReps`.
- Store correction separately.
- Change `repSource` to `sensor-corrected`.
- Recalculate confirmed volume from the corrected count.
- Do not fabricate sensor metrics for manually added reps.
- Mark consistency/velocity metrics as applying only to sensor-observed reps.
- Depending on the correction reason, invalidate automatic progression or require review.

## Interruption handling

Interruptions include:

- App backgrounding
- Sensor stream termination
- Phone orientation shift
- Calibration invalidation
- Large sample discontinuity
- Navigation away
- Workout cancellation
- Application restart

Behavior:

1. Stop accepting new samples.
2. Finalize or reject the active candidate safely.
3. Preserve an interrupted recording.
4. Show the reason.
5. Offer retry or manual fallback.
6. Never silently resume the same set after backgrounding.

## Persistence

Persist:

- Final confirmed set values
- Sensor summary and versions
- Rep provenance
- Manual correction
- Confidence and invalidation reasons

Do not store full raw sample arrays inside Redux workout history. Raw development recordings use the recording subsystem and retention policy.

## Compatibility and migration

When loading older workout history:

- Missing sensor fields mean `repSource: manual`.
- Do not require a schema migration for every old set if optional fields suffice.
- Version sensor metric payloads independently.
- Handle unknown future versions without crashing the workout history screen.

## Unit tests

- Lifecycle transition validation
- Cannot start before valid calibration
- Throttled rep updates do not lose final count
- Accept sensor result
- Correct sensor result while preserving provenance
- Manual fallback
- Interrupted set does not become completed automatically
- Raw samples never enter Redux actions
- Set metrics attach to the correct exercise/set
- Old manual set loads correctly
- Cleanup on unmount/navigation

## Integration tests

- Replay adapter drives a complete active set.
- Review accepts the expected count.
- Manual correction changes final reps and volume.
- Low-confidence fixture blocks automatic progression.
- Background event interrupts capture.
- Placement-shift fixture requires recalibration.
- User continues workout manually after failure.
- Completed workout history retains sensor summary.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Multiple workout stores diverge | Select one source of truth before integration |
| High-rate data freezes UI | Keep samples and math outside Redux/React state |
| Automatic count removes user control | Mandatory review/correction path |
| Sensor failure blocks workout | Manual fallback remains first-class |
| Corrections corrupt metrics | Preserve provenance and scope metrics to observed reps |

## Deliverables

- Authoritative active-workout data path decision
- Sensor session lifecycle/controller
- `useSensorSet`
- Set schema extension
- Active capture UI
- Review and manual correction UI
- Persistence and compatibility handling
- Integration tests using replay fixtures

## Completion gate

Phase 6 is complete when:

- A replay fixture can complete the real active-set flow.
- The user can accept, correct, retry, or discard sensor results.
- Sensor interruptions never block manual logging.
- High-frequency samples remain outside Redux.
- Workout history retains versioned summaries and provenance.
- Low-confidence sets cannot silently trigger progression.

