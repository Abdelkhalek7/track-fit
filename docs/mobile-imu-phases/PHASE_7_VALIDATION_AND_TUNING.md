# Phase 7: Validation and Tuning

## Objective

Measure pipeline accuracy and repeatability against independent ground truth, tune exercise profiles without data leakage, and define which metrics are approved for product use.

## Entry conditions

- Phases 1-6 work end to end through replay and active workout flow.
- Raw recordings, annotations, profile versions, and pipeline versions are available.
- Unsupported or low-confidence results are already rejected safely.

## Exit outcome

Every supported exercise/placement has a documented validation report, frozen profile version, known limitations, and automated regression fixtures.

## Validation principles

1. Correct total count is insufficient; detected events must align with true reps.
2. Correlation alone is insufficient for agreement or absolute error.
3. Tuning and evaluation recordings must be separated.
4. Results must be stratified by device, exercise, placement, load, tempo, and user.
5. Failed and negative cases remain in the report.
6. Metrics are enabled independently; rep counting may pass before velocity does.

## Dataset design

### Participants and devices

Prototype target:

- At least 5 testers if practical
- Mix of training experience
- At least one recent Android phone
- At least one older Android phone
- At least one iPhone
- Record exact device and OS versions

This is engineering validation, not a clinical study. Product or scientific claims require appropriately designed research beyond this phase.

### Exercises

Begin with 2-3 constrained profiles, for example:

- Vertical weight-stack movement
- Smith-machine squat or press
- Safely mounted barbell press, only if mounting is approved

Validate each exercise independently.

### Conditions per exercise

- Light, moderate, and heavy loads
- Slow, normal, and fast intended tempo
- Full reps
- Partial reps
- Paused reps
- Bounced/impact-heavy reps
- Near-failure reps
- Warmup and working sets
- Rack/unrack events
- At least one placement-shift test

### Negative recordings

- Stationary rest
- Walking/carrying
- Equipment adjustments
- Plate impacts
- Reracking
- Phone rotation
- Short movement fragments
- Sampling gaps and interrupted sessions

## Ground truth

Use video at 60 fps or higher when available.

For each rep annotate:

- Rep start
- Phase transition/turnaround
- Rep end
- Full/partial/assisted/invalid label
- Visible mount movement
- Rack/unrack and impacts

Create a synchronization event visible in video and sensor data, such as a deliberate tap before the set.

Where velocity or displacement is evaluated, derive an independent video-based reference using documented landmarks and scale calibration.

## Dataset split

Use a participant-aware split:

- Training/tuning set
- Development set
- Held-out validation set

Do not place nearly identical repetitions from one session into both tuning and held-out validation. Prefer holding out entire users or sessions.

## Rep-detection metrics

Calculate:

```text
precision = truePositives / (truePositives + falsePositives)
recall = truePositives / (truePositives + falseNegatives)
F1 = 2 * precision * recall / (precision + recall)
```

Also report:

- Absolute count error per set
- Boundary error
- False positives per minute of rest/negative motion
- Partial-rep rejection rate
- Placement-shift detection rate
- Interruption handling accuracy

Starting constrained-profile targets:

- Precision at least 95%
- Recall at least 95%
- No more than one count error per 20 controlled reps
- Zero false reps during ordinary rest recordings

Targets may be tightened before production.

## Boundary and tempo metrics

- Mean absolute rep-start error
- Mean absolute turnaround error
- Mean absolute rep-end error
- Concentric-duration absolute and percentage error
- Eccentric-duration absolute and percentage error

Starting target:

- Boundary error below approximately 100-150 ms
- Phase-duration error below approximately 10%

Report median, p90/p95, and worst cases, not only mean.

## ROM validation

For each ROM method report:

- Absolute error
- Percentage error
- Repeatability within repeated conditions
- Full-versus-partial classification performance
- Sensitivity to placement changes

Do not mix angular ROM and linear displacement in one result.

## Velocity validation

Prefer mean concentric velocity.

Report:

- Bias against reference
- Mean absolute error
- Root mean squared error
- Limits of agreement when the dataset supports it
- Within-device repeatability
- Cross-device variation
- Error by load and tempo
- Residual endpoint velocity
- Drift correction magnitude

Do not enable velocity-based progression merely because velocity tracks faster/slower ordering. Absolute and repeatability error must meet the product requirement.

## Filter tuning

Compare configurations using the same held-out criteria:

- Cutoff frequencies from 5-15 Hz
- Spike window sizes
- MAD multipliers
- Motion threshold multipliers
- Endpoint tolerances

Score each configuration across:

- Rep precision/recall
- Boundary timing
- Noise reduction
- Peak attenuation
- False-positive behavior
- Live latency

Freeze the chosen configuration with a new pipeline/profile version.

## Confidence calibration

Confidence should predict correctness.

Group outputs by confidence band and report actual error rates. If low-confidence results are as accurate as high-confidence results—or vice versa—the confidence model is not calibrated.

Validate that rejected low-confidence cases reduce false product claims, not merely reduce recall indiscriminately.

## Regression fixture set

Create small, representative fixtures for:

- Clean normal set
- Slow set
- Fast set
- Partial reps
- Rack/unrack
- Impacts
- Walking
- Placement shift
- Sampling gap
- Interrupted set
- Device-specific timing jitter

Each fixture should declare expected:

- Candidate windows
- Accepted count
- Rejection reasons
- Metric tolerances
- Set validity

## Reporting template

Each exercise profile report includes:

1. Profile and pipeline versions
2. Devices and participants
3. Mount description
4. Dataset size and split
5. Ground-truth method
6. Rep-detection results
7. Boundary/tempo results
8. ROM results
9. Velocity results
10. Negative-case results
11. Confidence calibration
12. Known failure modes
13. Approved product metrics
14. Unsupported claims
15. Recommended next data collection

## Approval levels

| Level | Meaning |
|---|---|
| Experimental | Visible only in Sensor Lab |
| Review-only | Shown after a set with a warning |
| Logging-approved | May populate set data after user review |
| Progression-approved | May contribute to automated recommendations |

Approve each metric separately for each exercise/placement profile.

## Automated tests

- Run all regression fixtures in CI.
- Fail on accepted-count differences.
- Fail on unexpected rejection-reason differences.
- Apply numeric tolerances to timing/metrics.
- Record pipeline/profile versions in snapshots.
- Require explicit fixture updates when algorithm output changes.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Overfitting to a few clean sets | Held-out users/sessions and negative fixtures |
| Correct count hides wrong boundaries | Boundary-level matching |
| One phone dominates results | Stratify and report by device |
| Confidence is arbitrary | Calibrate confidence bands against observed errors |
| Algorithm update silently changes history | Version pipeline output and regression fixtures |

## Deliverables

- Annotated tuning and held-out datasets
- Evaluation scripts
- Filter/profile comparison report
- Confidence calibration report
- Frozen exercise profile versions
- CI regression fixture suite
- Approved/experimental metric matrix
- Known-limitations document

## Completion gate

Phase 7 is complete when:

- Each supported profile has a held-out validation report.
- Rep detection meets the approved target or remains explicitly experimental.
- Tempo, ROM, and velocity are approved independently.
- Negative movements and interruptions are represented in regression tests.
- Confidence bands correlate with actual reliability.
- Product UI exposes only metrics at their approved level.

