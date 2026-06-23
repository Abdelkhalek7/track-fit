# Phase 5: Metrics and Progressive-Overload Inputs

## Objective

Calculate explainable per-repetition and set-level metrics from accepted candidates, while preventing unreliable sensor output from influencing progressive-overload recommendations.

## Entry conditions

- Accepted/rejected rep candidates contain phase windows and confidence.
- Calibration, filter, exercise profile, and placement versions are available.
- Entered exercise, load, units, equipment, and set type are known.

## Exit outcome

Each accepted repetition and completed set receives versioned metrics, confidence, and progression eligibility. No opaque universal performance score is introduced.

## Proposed files

```text
src/sensors/pipeline/
|-- velocityEstimator.ts
|-- romEstimator.ts
|-- tempoCalculator.ts
|-- repMetricsCalculator.ts
|-- setMetricsCalculator.ts
|-- velocityLoss.ts
|-- consistencyMetrics.ts
`-- progressionEligibility.ts

src/sensors/types/
`-- metrics.types.ts
```

## Metric classes

Metrics fall into three groups:

1. **Direct timing:** durations and timestamps.
2. **Estimated kinematics:** velocity, displacement, angle, and ROM.
3. **Workout calculations:** accepted reps, volume, comparisons, and progression eligibility.

Estimated kinematics must carry method and confidence. Direct timing should still be invalidated when phase boundaries are uncertain.

## Per-rep schema

```ts
interface RepMetrics {
  schemaVersion: 1;
  pipelineVersion: string;
  profileVersion: string;

  repId: string;
  index: number;
  startedAtMs: number;
  completedAtMs: number;

  eccentricDurationMs: number | null;
  concentricDurationMs: number | null;
  pauseDurationMs: number | null;
  totalDurationMs: number;

  meanConcentricVelocityMps: number | null;
  peakConcentricVelocityMps: number | null;
  meanEccentricVelocityMps: number | null;

  rom: RomMetric | null;
  peakAccelerationMps2: number | null;
  offAxisRatio: number;

  accepted: boolean;
  confidence: number;
  confidenceBreakdown: MetricConfidenceBreakdown;
  rejectionReasons: RepRejectionReason[];
}
```

## Tempo

Tempo output should retain numeric durations. Labels such as `controlled`, `fast`, or `explosive` are presentation categories derived from exercise-specific ranges.

Store:

- Eccentric duration
- Turnaround/pause duration
- Concentric duration
- Total repetition duration
- Optional phase ratios

Do not infer training quality from tempo without a configured target.

## Velocity estimation

Avoid continuous workout-wide integration. For each accepted repetition:

1. Use the segmented rep window.
2. Integrate primary-axis acceleration using actual uniform `dt`.
3. Confirm the start endpoint is approximately stationary.
4. Estimate final residual velocity.
5. Apply bounded endpoint drift correction.
6. Reject velocity when correction magnitude exceeds tolerance.

```text
driftSlope = finalIntegratedVelocity / repDuration

correctedVelocity(t) =
  integratedVelocity(t) - driftSlope * elapsedTime(t)
```

Record diagnostics:

- Initial velocity assumption
- Raw final residual velocity
- Applied correction magnitude
- Samples used
- Interpolated sample ratio
- Endpoint confidence

Prefer mean concentric velocity. Peak velocity remains secondary because it is more sensitive to sample rate, impacts, and filtering.

## ROM estimation

### Translation profile

- Integrate corrected velocity over the rep.
- Use phase boundaries and stationary endpoints.
- Report displacement and comparison to calibrated reference.

### Rotation profile

- Calculate orientation/angular displacement.
- Report degrees.
- Do not convert to linear displacement without known geometry.

```ts
interface RomMetric {
  value: number;
  unit: 'meters' | 'centimeters' | 'degrees' | 'normalized';
  method: 'integrated-displacement' | 'orientation-angle';
  referenceValue?: number;
  normalizedPercent?: number;
  confidence: number;
}
```

## Consistency

Set consistency metrics may include:

- ROM coefficient of variation
- Concentric-time variation
- Eccentric-time variation
- Mean-velocity variation
- Off-axis variation

Do not calculate consistency for fewer than three accepted reps. Display the number of contributing reps.

## Set schema

```ts
interface SensorSetMetrics {
  schemaVersion: 1;
  pipelineVersion: string;
  source: SensorSource;
  exerciseId: string;
  exerciseProfileVersion: string;
  placementProfileId: string;

  detectedCandidates: number;
  acceptedReps: number;
  rejectedCandidates: number;
  manualRepOverride?: number;

  reps: RepMetrics[];

  meanConcentricVelocityMps: number | null;
  fastestRepVelocityMps: number | null;
  slowestRepVelocityMps: number | null;
  velocityLossPercent: number | null;

  meanRom: number | null;
  romConsistency: number | null;
  tempoConsistency: number | null;

  enteredWeightKg: number | null;
  effectiveVolumeKg: number | null;

  confidence: number;
  validForProgression: boolean;
  invalidationReasons: ProgressionInvalidationReason[];
}
```

## Velocity-loss calculation

For at least three valid repetitions:

1. Consider the first three accepted reps.
2. Select the fastest two.
3. Use their mean as reference velocity.
4. Compare the final accepted, velocity-valid rep.

```text
referenceVelocity = mean(fastestTwo(firstThreeValidReps))

velocityLossPercent =
  (referenceVelocity - finalRepVelocity)
  / referenceVelocity * 100
```

Do not calculate velocity loss when:

- Fewer than three velocity-valid reps exist
- The load changes within the set
- Placement changes
- A major discontinuity occurs
- Endpoint correction is excessive
- The final accepted rep has invalid velocity
- The set is manually split or interrupted

Do not clamp negative velocity loss away. A faster final rep can be real and should remain visible, though interpretation must be cautious.

## Effective volume

```text
effectiveVolumeKg = enteredWeightKg * acceptedRepCount
```

If a manual rep override exists, retain both:

- Sensor-derived volume
- Final user-confirmed logged volume

The progression engine should use confirmed workout data while preserving sensor provenance.

## Progression eligibility

```ts
type ProgressionInvalidationReason =
  | 'low-set-confidence'
  | 'invalid-calibration'
  | 'placement-shift'
  | 'sampling-discontinuity'
  | 'insufficient-valid-reps'
  | 'missing-load'
  | 'load-changed'
  | 'rom-not-comparable'
  | 'exercise-profile-changed'
  | 'warmup-set'
  | 'manual-review-required';
```

A set can be logged while still being invalid for automated progression.

## Progression recommendation inputs

Compare only sets sharing:

- Exercise identity
- Equipment type
- Exercise/placement profile compatibility
- Load units
- Set classification
- Comparable ROM method and confidence

Initial explainable rules:

```text
Target reps completed
+ stable ROM
+ acceptable velocity behavior
+ high confidence
=> eligible for a small load increase

Target reps completed
+ deteriorating ROM/tempo
=> maintain load

Target reps missed
+ high confidence
=> maintain or reduce load

Low confidence or incompatible history
=> no automated recommendation
```

The exact velocity-loss thresholds must remain goal- and exercise-specific and should not be presented as universal physiology.

## Confidence

Per-metric confidence differs. A repetition may have:

- High timing confidence
- Medium ROM confidence
- Low velocity confidence

Do not hide this by assigning one high overall number to every field.

```ts
interface MetricConfidenceBreakdown {
  segmentation: number;
  sampling: number;
  calibration: number;
  placement: number;
  endpoints: number;
  velocity?: number;
  rom?: number;
}
```

## Unit tests

- Phase duration calculation
- Trapezoidal integration with known acceleration
- Endpoint drift correction
- Excessive correction rejection
- Translation ROM fixture
- Rotation ROM fixture
- Consistency with fewer than three reps returns null
- Velocity reference selection
- Positive, zero, and negative velocity loss
- Effective volume with sensor and manual counts
- Progression invalidation reasons
- Incompatible historical set comparison
- Metric schema serialization

## Validation requirements before UI claims

- Timing compared with annotated video
- ROM compared with video displacement/angle
- Mean velocity compared with video-derived mean velocity where feasible
- Repeatability across repeated controlled reps
- Cross-device comparison
- Error distribution, not correlation alone

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Double integration produces plausible but wrong displacement | Per-rep endpoints, drift diagnostics, and validation |
| One set confidence hides weak velocity | Keep per-metric confidence |
| Manual correction destroys provenance | Preserve detected and confirmed values |
| Incompatible historical sets are compared | Enforce profile/equipment/ROM compatibility |
| Product exposes an opaque score too early | Keep metrics and rule explanations separate |

## Deliverables

- Tempo calculations
- Per-rep velocity estimator with drift diagnostics
- Translation and rotation ROM estimators
- Consistency metrics
- Set aggregation
- Velocity-loss implementation
- Progression eligibility and invalidation reasons
- Unit and replay tests

## Completion gate

Phase 5 is complete when:

- Timing, ROM, and velocity metrics carry method and confidence.
- Velocity invalidates itself when endpoints or drift correction are unreliable.
- Velocity loss follows the documented reference rule.
- Logged volume preserves sensor and manual provenance.
- Ineligible sets cannot silently produce progression recommendations.
- Metric output is deterministic and schema-versioned.

