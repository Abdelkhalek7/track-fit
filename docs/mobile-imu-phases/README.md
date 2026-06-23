# Mobile IMU Implementation Phases

This directory turns the [Mobile IMU Pipeline Validation Plan](../MOBILE_IMU_PIPELINE_VALIDATION.md) into implementation-ready phases.

The phone IMU is a temporary data source used to validate FitSense signal acquisition, filtering, repetition detection, calculations, and workout integration. The processing pipeline must remain independent of `expo-sensors` so a Bluetooth IMU can replace the phone adapter later.

## Phase sequence

| Phase | Document | Primary outcome |
|---:|---|---|
| 1 | [Acquisition and Sensor Lab](./PHASE_1_ACQUISITION_AND_SENSOR_LAB.md) | Reliable timestamped phone IMU stream and live diagnostics |
| 2 | [Recording and Replay](./PHASE_2_RECORDING_AND_REPLAY.md) | Versioned datasets that can be replayed deterministically |
| 3 | [Calibration and Preprocessing](./PHASE_3_CALIBRATION_AND_PREPROCESSING.md) | Validated, calibrated, resampled, and filtered signals |
| 4 | [Segmentation and Rep Detection](./PHASE_4_SEGMENTATION_AND_REP_DETECTION.md) | Exercise-aware repetition candidates, phases, and rejection reasons |
| 5 | [Metrics and Progressive Overload](./PHASE_5_METRICS_AND_OVERLOAD.md) | Per-rep/set metrics and safe progression inputs |
| 6 | [Workout Integration](./PHASE_6_WORKOUT_INTEGRATION.md) | Sensor-assisted active sets with manual correction and persistence |
| 7 | [Validation and Tuning](./PHASE_7_VALIDATION_AND_TUNING.md) | Measured accuracy, regression fixtures, and approved exercise profiles |
| 8 | [Bluetooth Migration Readiness](./PHASE_8_BLUETOOTH_READINESS.md) | Frozen sensor contract and adapter-only hardware migration |

## Dependency flow

```text
Phase 1: acquire
    |
    v
Phase 2: record/replay
    |
    v
Phase 3: validate/filter
    |
    v
Phase 4: segment/count
    |
    v
Phase 5: calculate metrics
    |
    v
Phase 6: integrate workouts
    |
    v
Phase 7: validate/tune
    |
    v
Phase 8: swap input adapter
```

Phases may overlap only after the upstream contracts used by the downstream phase are stable. For example, UI work in Phase 6 can begin while Phase 5 is being tuned, but persistence must not be finalized until the metric schema is versioned.

## Shared engineering rules

1. Use sensor timestamps for motion calculations; receipt timestamps are diagnostic only.
2. Keep high-frequency samples outside Redux and React render state.
3. Preserve raw recordings so algorithm changes can be replayed.
4. Make every transformation deterministic and testable with pure functions where possible.
5. Never silently convert uncertain measurements into accepted repetitions.
6. Every rejected result must carry a reason and confidence breakdown.
7. Manual workout logging must remain available at every phase.
8. Do not publish velocity-based progression until validation thresholds are met.
9. Store schema and pipeline versions with every recording and set summary.
10. Treat secure phone mounting as a prerequisite, not an application warning that can be ignored.

## Shared terminology

- **Raw sample:** A timestamped sample emitted by a sensor adapter.
- **Validated sample:** A raw sample annotated with timing and integrity results.
- **Processed sample:** A resampled, calibrated, coordinate-normalized, filtered sample.
- **Candidate rep:** Motion that entered the repetition state machine but may still be rejected.
- **Accepted rep:** A candidate satisfying phase, ROM, timing, continuity, and confidence rules.
- **Exercise profile:** Configuration defining phase order, axis behavior, thresholds, and plausible durations.
- **Placement profile:** Metadata describing how and where the sensor is mounted.
- **Ground truth:** Human/video annotations used to evaluate pipeline output.
- **Pipeline version:** Identifier for the complete processing configuration used to produce metrics.

## Global non-goals

The phone prototype will not attempt to prove:

- Universal exercise recognition
- Muscle activation or injury risk
- Whole-body technique from one IMU
- Accurate force or power without validated external load and geometry
- Universal effort or performance scores
- Reliable continuous position through unrestricted double integration

## Program completion gate

The program is complete when the same recorded raw session produces deterministic output, constrained exercises meet their validation thresholds, active workout sets can accept or correct sensor results, and a simulated Bluetooth adapter can feed the pipeline without changing signal-processing code.

