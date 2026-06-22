# Phase 3: Calibration and Preprocessing

## Objective

Transform irregular, device-coordinate raw samples into validated, uniformly timed, calibrated, gravity-corrected, exercise-coordinate signals suitable for live repetition segmentation.

## Entry conditions

- Live and replay adapters emit `RawImuSample`.
- Recordings include metadata and integrity summaries.
- Stationary, impact, walking, and controlled-set recordings exist.

## Exit outcome

The same raw recording always produces the same processed sample stream, with explicit quality flags, discontinuities, filter delay, and calibration results.

## Proposed files

```text
src/sensors/pipeline/
|-- sampleValidation.ts
|-- calibration.ts
|-- resampling.ts
|-- spikeFilter.ts
|-- lowPassFilter.ts
|-- orientation.ts
|-- coordinateTransform.ts
|-- preprocessingPipeline.ts
`-- filterConfiguration.ts

src/sensors/types/
|-- calibration.types.ts
`-- processedSample.types.ts
```

## Pipeline order

```text
raw sample
  -> structural validation
  -> timestamp validation
  -> discontinuity detection
  -> uniform resampling
  -> bias correction
  -> isolated spike handling
  -> orientation/gravity processing
  -> exercise-frame projection
  -> low-pass filters
  -> processed sample + quality flags
```

The exact ordering must be versioned. Changing order can materially change output even when individual filters remain unchanged.

## Calibration model

```ts
interface CalibrationResult {
  schemaVersion: 1;
  startedAtMs: number;
  completedAtMs: number;
  sampleCount: number;
  observedRateHz: number;

  accelerometerBias: Vector3;
  gyroscopeBias: Vector3;
  gravityVector: Vector3;
  initialOrientation?: Quaternion;

  accelerationNoiseMad: Vector3;
  gyroscopeNoiseMad: Vector3;
  timestampJitterMs: number;

  movementAxis?: Vector3;
  axisConfidence?: number;

  quality: number;
  valid: boolean;
  rejectionReasons: CalibrationRejectionReason[];
}
```

## Stationary calibration workflow

1. Require 2-3 seconds of samples.
2. Validate minimum sample count and observed rate.
3. Calculate per-axis mean, median, standard deviation, and MAD.
4. Calculate acceleration magnitude stability.
5. Estimate gyroscope bias from the stationary mean.
6. Estimate gravity direction from gravity-inclusive acceleration.
7. Confirm gravity magnitude is plausible for the normalized units.
8. Score timestamp regularity.
9. Reject the window if movement is detected.
10. Persist the result with the recording/set metadata.

Do not continuously adapt the stationary bias during active repetitions. Bias updates should happen only in confidently stationary windows and must be bounded.

## Movement-axis calibration

Use a slow demonstration repetition when the exercise profile does not define a reliable world axis.

Candidate approaches:

- World vertical axis for vertical stacks and guided bars
- Principal direction of gravity-corrected acceleration during the demo rep
- Dominant angular axis for lever-based movement
- Explicit orientation selected from a placement profile

Axis selection must return a confidence value. Reject ambiguous demonstrations with strong multi-axis movement rather than choosing an unstable axis.

## Structural sample validation

Reject or flag:

- Non-finite numeric values
- Missing required fields
- Unsupported schema versions
- Out-of-range normalized units
- Impossible orientation values
- Sensor timestamps outside the active session

```ts
interface ValidatedImuSample extends RawImuSample {
  deltaTimeMs: number | null;
  valid: boolean;
  warnings: SensorWarning[];
  discontinuityBefore: boolean;
}
```

## Timestamp validation

Classify timing events:

- Regular interval
- Small jitter
- Duplicate timestamp
- Backward timestamp
- Short missing interval
- Large gap/discontinuity

Starting definitions for a nominal 100 Hz stream:

| Event | Starting rule |
|---|---|
| Duplicate | `dt == 0` |
| Backward | `dt < 0` |
| Short gap | approximately 20-50 ms |
| Large gap | greater than approximately 50 ms |

Final thresholds should scale with the observed median interval rather than remain hard-coded to 10 ms.

## Uniform resampling

Resample onto a uniform grid using the selected effective rate.

Rules:

- Interpolate only short, bounded gaps.
- Mark every interpolated sample.
- Do not interpolate across discontinuities.
- Do not extrapolate before the first or after the last real sample.
- Split processed streams at large gaps.
- Preserve raw values and timestamps separately.

```ts
interface ResampledImuSample extends RawImuSample {
  interpolated: boolean;
  sourceTimestampRange?: [number, number];
}
```

## Bias correction

Apply stationary calibration:

```text
correctedGyro = rawGyro - calibratedGyroBias
correctedAcceleration = rawAcceleration - calibratedAccelerationBias
```

Do not subtract gravity as a fixed device-axis vector after the phone rotates. Gravity removal must use current orientation or platform-provided linear acceleration.

## Spike handling

Use a short Hampel or median-based detector for isolated outliers.

Configuration should include:

- Odd window size
- MAD multiplier
- Minimum MAD floor
- Replacement method
- Maximum consecutive replacements

Rules:

- Replace isolated spikes only.
- Do not replace sustained high acceleration automatically.
- Mark modified samples.
- If too many adjacent samples are outliers, mark a corrupt interval instead of smoothing it into valid motion.

## Orientation and gravity processing

Preferred order:

1. Evaluate platform-provided gravity-free acceleration.
2. Verify stationary output approaches zero.
3. Use orientation/rotation information to transform into a stable frame.
4. If necessary, introduce a quaternion orientation filter behind a replaceable interface.

```ts
interface OrientationEstimator {
  reset(calibration: CalibrationResult): void;
  update(sample: ResampledImuSample): OrientationEstimate;
}
```

Avoid magnetometer dependence in the initial prototype because gym equipment can distort magnetic measurements. Roll and pitch relative to gravity are usually more useful than absolute heading for constrained lifts.

## Exercise-coordinate projection

Create a coordinate frame containing:

- Primary movement axis
- Two orthogonal off-axis directions
- Rotation axes

```text
primaryAcceleration = dot(linearAccelerationWorld, primaryAxis)
offAxisEnergy = norm(linearAccelerationWorld - primaryAcceleration * primaryAxis)
```

Off-axis energy contributes to placement/motion confidence and may help identify walking, swinging, or a mount shift.

## Low-pass filtering

Initial filter:

- Causal second-order Butterworth
- Initial cutoff: 8-10 Hz
- Coefficients based on effective sample rate
- Explicit reset at stream discontinuities

Maintain at least:

- Segmentation acceleration: aggressively filtered
- Metric acceleration: less aggressive filter
- Filtered rotation signal

Store filter configuration:

```ts
interface FilterConfiguration {
  version: string;
  sampleRateHz: number;
  segmentationCutoffHz: number;
  metricCutoffHz: number;
  order: number;
  spikeWindowSamples: number;
  spikeMadMultiplier: number;
}
```

## Processed sample contract

```ts
interface ProcessedImuSample {
  timestampMs: number;
  source: SensorSource;

  linearAccelerationWorld: Vector3;
  primaryAcceleration: number;
  primaryAccelerationForMetrics: number;
  offAxisAcceleration: number;

  rotationRate: Vector3;
  orientation?: Quaternion;

  interpolated: boolean;
  modifiedBySpikeFilter: boolean;
  discontinuityBefore: boolean;
  quality: number;
  warnings: SensorWarning[];
}
```

## Sensor Lab additions

- Calibration countdown and stability indicator
- Calibration rejection messages
- Raw versus corrected acceleration
- Raw versus filtered primary-axis chart
- Filter cutoff selector for replay experiments
- Off-axis energy chart
- Discontinuity markers
- Interpolated/modified sample markers
- Filter delay estimate

## Offline filter experiments

For each approved dataset, compare cutoff frequencies from 5-15 Hz and record:

- Stationary RMS noise
- Peak attenuation
- Turnaround timing shift
- False movement events
- Later rep precision and recall

Do not select a filter based only on visual smoothness.

## Unit tests

- Calibration mean/MAD calculations
- Moving calibration rejection
- Low sample-rate calibration rejection
- Duplicate/backward timestamp handling
- Short-gap interpolation
- Large-gap discontinuity
- Spike replacement and sustained-motion preservation
- Butterworth output against known fixtures
- Filter reset at a discontinuity
- Coordinate projection with known vectors
- Stationary gravity-corrected output near zero
- Deterministic processed output on replay

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Filtering looks smooth but shifts phase timing | Measure delay against annotations |
| Gravity leaks into movement signal | Validate stationary and rotated-phone fixtures |
| Integration later amplifies small bias | Enforce per-rep endpoints and confidence gates |
| Axis demo is ambiguous | Reject and request another calibration |
| Filter changes invalidate historical metrics | Version every pipeline configuration |

## Deliverables

- Calibration and rejection logic
- Sample/timestamp validation
- Uniform resampler
- Spike detector
- Orientation/gravity interface
- Exercise-frame projection
- Versioned causal filters
- Processed sample contract
- Replay-driven tests and filter comparison report

## Completion gate

Phase 3 is complete when:

- Stationary calibration passes stable recordings and rejects moving ones.
- Large timing gaps create discontinuities rather than fabricated motion.
- Stationary processed acceleration is near zero within measured noise limits.
- Raw and filtered charts expose delay and modifications.
- Replaying the same fixture produces deterministic processed samples.
- Filter configuration is explicit and versioned.

