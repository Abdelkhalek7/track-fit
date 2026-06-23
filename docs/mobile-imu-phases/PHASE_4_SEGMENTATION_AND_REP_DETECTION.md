# Phase 4: Segmentation and Rep Detection

## Objective

Convert processed motion into exercise-aware repetition candidates, phase boundaries, accepted repetitions, and explicit rejection reasons without relying on simple peak counting.

## Entry conditions

- Phase 3 emits deterministic `ProcessedImuSample` streams.
- Calibration includes an exercise movement axis or a profile supplies one.
- Full-rep and negative-motion recordings are annotated.

## Exit outcome

The pipeline identifies eccentric, turnaround, concentric, lockout, and idle phases for initial constrained exercises and rejects impacts, walking, partial movement, and invalid timing.

## Proposed files

```text
src/sensors/pipeline/
|-- motionFeatures.ts
|-- motionSegmentation.ts
|-- repStateMachine.ts
|-- repAcceptance.ts
`-- adaptiveThresholds.ts

src/sensors/profiles/
|-- exerciseProfiles.ts
|-- placementProfiles.ts
`-- profileValidation.ts

src/sensors/types/
`-- segmentation.types.ts
```

## Exercise profile

```ts
interface ExerciseSensorProfile {
  version: string;
  exerciseId: string;
  equipment: 'weight-stack' | 'smith-machine' | 'barbell';
  phaseOrder: 'eccentric-first' | 'concentric-first';
  movementModel: 'translation' | 'rotation';

  minRepDurationMs: number;
  maxRepDurationMs: number;
  minPhaseDurationMs: number;
  maxPauseDurationMs: number;
  refractoryPeriodMs: number;

  minimumAmplitude: number;
  maximumOffAxisRatio: number;
  returnToBaselineTolerance: number;

  thresholdMultipliers: {
    motionStartMad: number;
    motionStopMad: number;
    turnaroundMad: number;
  };
}
```

Profiles are versioned data, not scattered constants in UI components.

## Feature extraction

Calculate low-cost streaming features:

- Primary-axis acceleration and sign
- Smoothed primary-axis acceleration
- Estimated short-window velocity trend
- Rotation magnitude
- Off-axis energy
- Motion energy over a rolling window
- Distance from calibrated baseline orientation
- Time above/below adaptive thresholds

Features must be causal. Offline zero-phase filters cannot be used if the live pipeline cannot reproduce them.

## Adaptive thresholds

Derive motion thresholds from calibration noise:

```text
motionStart = noiseMedian + startMultiplier * noiseMAD
motionStop = noiseMedian + stopMultiplier * noiseMAD
```

Use hysteresis: the start threshold must be higher than the stop threshold. This prevents rapid state switching near the noise floor.

Bounds are still necessary so an unusually noisy calibration cannot create unusably high thresholds.

## Rep state machine

```text
IDLE
  -> FIRST_PHASE_STARTED
  -> FIRST_PHASE_ACTIVE
  -> TURNAROUND
  -> SECOND_PHASE_ACTIVE
  -> ENDPOINT_CANDIDATE
  -> REP_COMPLETED
  -> REFRACTORY
  -> IDLE
```

The profile maps first/second phase to eccentric/concentric.

### IDLE

- Maintain a stationary baseline estimate only when confidence is high.
- Ignore isolated impacts that do not sustain motion.
- Transition only after motion exceeds the start threshold for the configured duration.

### FIRST_PHASE

- Require directional consistency.
- Track duration, energy, off-axis movement, and displacement/angle proxy.
- Abort if motion stops too quickly or reverses without minimum amplitude.

### TURNAROUND

- Detect a valid directional reversal or near-zero velocity region.
- Allow exercise-specific pauses.
- Reject excessive pause duration unless the profile explicitly permits paused reps.

### SECOND_PHASE

- Require movement in the expected return direction.
- Continue collecting amplitude and timing.
- Avoid accepting a rep merely because acceleration crossed zero.

### ENDPOINT

- Require return toward baseline position/orientation.
- Require stable or near-zero endpoint velocity.
- Confirm the sample stream did not cross a discontinuity.

### REFRACTORY

- Prevent rerack vibration or oscillation from becoming another rep.
- End early only after stable baseline is restored.

## Candidate model

```ts
interface RepCandidate {
  id: string;
  exerciseProfileVersion: string;
  startedAtMs: number;
  turnaroundAtMs?: number;
  completedAtMs?: number;

  firstPhase: PhaseWindow;
  turnaround?: PhaseWindow;
  secondPhase?: PhaseWindow;

  samples: ProcessedImuSample[];
  discontinuities: number;
  offAxisRatio: number;
  baselineReturnError?: number;

  accepted?: boolean;
  confidence?: number;
  rejectionReasons: RepRejectionReason[];
}
```

## Rejection reasons

Define a stable enumeration:

```ts
type RepRejectionReason =
  | 'too-short'
  | 'too-long'
  | 'phase-too-short'
  | 'missing-turnaround'
  | 'missing-return-phase'
  | 'insufficient-amplitude'
  | 'partial-range'
  | 'did-not-return-to-baseline'
  | 'excessive-off-axis-motion'
  | 'sampling-discontinuity'
  | 'sensor-saturation'
  | 'placement-shift'
  | 'calibration-invalid'
  | 'low-confidence'
  | 'interrupted';
```

Never collapse all rejection into `invalid rep` in diagnostic output.

## Placement-shift detection

While idle and at rep endpoints, compare current orientation and gravity relationship to calibration.

When shift exceeds tolerance:

- Mark the current candidate invalid.
- Stop automatic counting.
- Require recalibration.
- Preserve raw recording and the shift event.

## Negative-motion classification

The first implementation need not identify every non-rep movement semantically. It must prevent them from being accepted.

Negative fixtures include:

- Single plate impact
- Repeated vibration
- Rack/unrack only
- Walking
- Picking up and setting down the phone
- Phone rotation without a complete lift
- Short partial movement
- Equipment adjustment

## Rep confidence

Combine:

- Calibration quality
- Sample continuity
- Phase completeness
- Duration plausibility
- Movement amplitude
- Baseline return
- Off-axis behavior
- Endpoint stability

Keep the component values so tuning can explain why confidence changed.

## Manual annotation comparison

Replay output should align candidates with ground-truth rep windows and classify:

- True positive
- False positive
- False negative
- Boundary mismatch
- Correct rejection

Do not tune solely against total count. A detector can produce the right count while matching the wrong motion events.

## Sensor Lab additions

- Current state-machine state
- Adaptive thresholds
- Live candidate duration
- Phase-colored chart regions
- Accepted/rejected candidate list
- Rejection reason details
- Placement-shift warning
- Ground-truth versus detected overlay during replay

## Unit tests

- Valid eccentric-first sequence
- Valid concentric-first sequence
- Hysteresis near noise threshold
- Too-short motion rejection
- Missing second phase rejection
- Long pause handling
- Partial-range rejection
- Discontinuity rejection
- Refractory behavior
- Placement shift invalidation
- Reset after stop/cancel
- Deterministic candidate boundaries on replay fixtures

## Initial tuning protocol

1. Tune stationary/start thresholds using negative datasets.
2. Tune phase duration using slow/normal/fast full reps.
3. Tune amplitude and baseline return using full/partial pairs.
4. Tune off-axis limits using walking and mount-shift data.
5. Freeze one profile version.
6. Evaluate against recordings not used during tuning.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Correct count but wrong event matching | Evaluate boundary alignment, not count alone |
| One threshold fails across devices | Normalize against calibration noise and validate profiles |
| Rerack becomes a rep | Require full ordered phases, amplitude, and baseline return |
| Slow reps time out | Use generous profile-specific bounds and annotated slow sets |
| Profiles overfit one athlete | Separate tuning and validation recordings across users |

## Deliverables

- Versioned exercise and placement profiles
- Streaming feature extractor
- Adaptive thresholds
- Rep finite-state machine
- Candidate acceptance/rejection logic
- Placement-shift invalidation
- Confidence breakdown
- Annotated replay comparison

## Completion gate

Phase 4 is complete when:

- Full controlled reps are segmented into the required phases.
- Common negative movements are rejected.
- Partial reps are rejected or explicitly labeled.
- Every candidate contains a confidence breakdown and rejection reasons.
- Placement shifts stop counting and require recalibration.
- Output is deterministic across repeated fixture replays.

