# Mobile IMU Pipeline Validation Plan

> Detailed implementation documents: [Mobile IMU Implementation Phases](./mobile-imu-phases/README.md)

## 1. Purpose

FitSense will temporarily use a physical phone's built-in inertial measurement unit (IMU) to validate the motion-processing pipeline before integrating the production Bluetooth sensor.

The phone is a test input device, not the final product sensor. The work completed here must remain reusable when the Bluetooth IMU becomes available.

The prototype will validate:

- Timestamped sensor acquisition
- Calibration and placement checks
- Noise and spike filtering
- Coordinate normalization and gravity removal
- Repetition detection and phase segmentation
- Range-of-motion (ROM) and tempo calculations
- Per-repetition velocity estimation
- Intra-set velocity-loss calculation
- Confidence scoring and rejection reasons
- Set-level progressive-overload inputs
- Recorded-session replay and regression testing

The core architectural requirement is sensor independence:

```text
Phone DeviceMotion --+
                     +--> Normalized IMU samples --> Processing pipeline
Bluetooth IMU -------+                             (shared)
```

---

## 2. Prototype Scope

### 2.1 Initial supported movements

Start with constrained exercises where the phone can be rigidly attached to the moving load:

- Weight-stack machines
- Smith-machine movements
- Barbell movements only when a secure, purpose-built phone mount is available

These movements provide repeatable trajectories and clear stationary endpoints, which are valuable for testing filtering, segmentation, and drift correction.

### 2.2 Initially unsupported movements

- Dumbbell and kettlebell exercises
- Alternating-arm or independent-limb exercises
- Bodyweight exercises
- Free-moving cable attachments
- Isometric exercises
- A phone carried in a pocket or held by the athlete
- Whole-body technique assessment
- Automatic power or estimated one-repetition maximum calculations

### 2.3 Safety requirement

The phone must be secured using a rigid, load-appropriate case or clamp. A loose phone creates invalid measurements and can become a dangerous projectile. Testing must stop if the mount shifts, loosens, or interferes with the equipment.

---

## 3. Proposed Architecture

### 3.1 Module structure

```text
src/
|-- sensors/
|   |-- adapters/
|   |   |-- SensorAdapter.ts
|   |   |-- MobileImuAdapter.ts
|   |   `-- BluetoothImuAdapter.ts       # Future
|   |-- pipeline/
|   |   |-- sampleValidation.ts
|   |   |-- calibration.ts
|   |   |-- resampling.ts
|   |   |-- spikeFilter.ts
|   |   |-- lowPassFilter.ts
|   |   |-- coordinateTransform.ts
|   |   |-- motionSegmentation.ts
|   |   |-- repDetector.ts
|   |   |-- velocityEstimator.ts
|   |   |-- metricsCalculator.ts
|   |   `-- confidenceCalculator.ts
|   |-- recording/
|   |   |-- SensorRecorder.ts
|   |   |-- SensorReplay.ts
|   |   `-- recordingStorage.ts
|   |-- profiles/
|   |   |-- exerciseProfiles.ts
|   |   `-- defaultProfile.ts
|   |-- types/
|   |   |-- sensor.types.ts
|   |   |-- calibration.types.ts
|   |   `-- metrics.types.ts
|   `-- SensorPipeline.ts
|-- hooks/
|   |-- useSensor.ts
|   `-- useSensorSet.ts
`-- screens/
    `-- developer/
        `-- SensorLabScreen.tsx
```

### 3.2 Sensor adapter contract

```ts
interface SensorAdapter {
  source: 'mobile-imu' | 'bluetooth-imu';

  isAvailable(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
  start(options: SensorStartOptions): Promise<void>;
  subscribe(listener: (sample: RawImuSample) => void): Subscription;
  stop(): Promise<void>;
}
```

The phone and Bluetooth adapters must emit the same normalized raw format:

```ts
interface RawImuSample {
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

  source: 'mobile-imu' | 'bluetooth-imu';
}

interface Vector3 {
  x: number;
  y: number;
  z: number;
}
```

Calculations must use `sensorTimestampMs`. Callback arrival time is diagnostic only because application scheduling can delay callbacks.

---

## 4. Phone Sensor Acquisition

Use Expo's `DeviceMotion` API from `expo-sensors` as the primary source because it exposes synchronized acceleration, gravity-aware acceleration, orientation, and rotation-rate information.

Initial configuration:

| Setting | Initial value |
|---|---:|
| Requested sampling rate | 100 Hz |
| Requested update interval | 10 ms |
| Minimum acceptable observed rate | 50 Hz |
| Stationary calibration duration | 2-3 seconds |
| Raw recording | Enabled in development |
| Supported app state | Foreground |

The application must calculate the observed rate instead of assuming the requested rate was delivered:

```text
observedRateHz = sampleCount / recordingDurationSeconds
```

The adapter must identify and report:

- Permission denial
- Sensor unavailability
- Missing gyroscope or orientation values
- Irregular or backward timestamps
- App backgrounding
- Actual sample rate falling below the acceptable threshold
- Sensor subscription stopping unexpectedly

---

## 5. Sensor Laboratory Screen

Build an internal `SensorLabScreen` before integrating automatic detection into completed workout sets.

### 5.1 Controls and status

- Sensor availability and permission status
- Requested and observed sample rate
- Current phone orientation
- Exercise, equipment, placement, and load selection
- Start calibration
- Start and stop recording
- Start and stop a test set
- Manual `Mark repetition` control
- Save, export, and replay controls

### 5.2 Live diagnostics

- Raw acceleration on each axis
- Gravity-inclusive acceleration
- Filtered acceleration
- Rotation rate
- Dominant movement axis
- Current movement phase
- Candidate and accepted repetition counts
- Current confidence
- Rejection or warning reasons
- Missing, invalid, and interpolated sample counts

### 5.3 Charts

- Raw projected acceleration
- Filtered projected acceleration
- Estimated velocity
- Rep boundaries
- Eccentric/concentric transitions
- Rejected motion windows

High-frequency samples must remain in the pipeline or a bounded ring buffer. Do not dispatch every sample into Redux. Redux should receive lifecycle state, completed repetitions, warnings, and set summaries.

---

## 6. Calibration

Calibration is required before each exercise and whenever the phone is moved or remounted.

### 6.1 Stationary calibration

The athlete leaves the mounted phone still for 2-3 seconds. Calculate:

- Mean acceleration per axis
- Acceleration standard deviation and median absolute deviation (MAD)
- Gyroscope bias per axis
- Gyroscope standard deviation and MAD
- Gravity vector
- Initial orientation
- Effective sampling rate
- Timestamp jitter
- Stationary noise floor

```ts
interface CalibrationResult {
  completedAt: number;
  sampleRateHz: number;

  accelerometerBias: Vector3;
  gyroscopeBias: Vector3;
  gravityVector: Vector3;

  accelerationNoiseMad: Vector3;
  gyroscopeNoiseMad: Vector3;

  initialOrientation?: Quaternion;
  quality: number;
  valid: boolean;
  rejectionReason?: string;
}
```

Reject calibration when:

- The phone moves during the window
- Gyroscope variation exceeds the stationary threshold
- Acceleration magnitude varies excessively
- There are major sample gaps
- The effective rate is too low or unstable
- Required sensor fields are unavailable

### 6.2 Movement-axis calibration

After stationary calibration, request one slow demonstration repetition. Use it to determine:

- Dominant movement axis
- Expected direction and phase order
- Approximate movement amplitude
- Expected repetition duration
- Whether translation or rotation is the more reliable signal
- Off-axis motion characteristics

For a vertical weight stack, the dominant world axis should generally align with gravity. For lever machines, angular displacement can be more reliable than acceleration-derived linear displacement.

---

## 7. Sample Validation

Validate every sample before filtering. Samples must be rejected or annotated when they contain:

- `NaN` or infinite values
- Missing required axes
- Duplicate timestamps
- Timestamps moving backward
- Implausible time intervals
- Acceleration or rotation beyond configured physical limits
- Accelerometer or gyroscope saturation
- Sudden implausible orientation changes
- Callback delays indicating an app stall

```ts
interface ValidatedImuSample extends RawImuSample {
  deltaTimeMs: number;
  valid: boolean;
  warnings: SensorWarning[];
}
```

Maintain counters for:

- Duplicate samples
- Invalid samples
- Estimated missing samples
- Interpolated samples
- Large gaps
- Saturated samples
- Sampling-rate instability

These values must contribute to measurement confidence. Errors must not disappear silently.

---

## 8. Resampling

Phone sampling intervals are not perfectly uniform. Resample valid data onto a uniform time grid, initially at 100 Hz.

```text
0 ms, 10 ms, 20 ms, 30 ms, ...
```

Rules:

- Interpolate short gaps up to approximately 30-50 ms.
- Never interpolate across long gaps or disconnections.
- Mark large gaps as explicit discontinuities.
- Lower confidence or reject repetitions that cross discontinuities.
- Preserve the original raw timestamps and values for diagnostics.
- Recalculate filter coefficients if the selected effective rate changes materially.

---

## 9. Filtering Pipeline

Filtering must be causal so the same implementation works for live feedback and offline replay.

### 9.1 Bias correction

```text
correctedGyroscope = rawGyroscope - calibratedGyroscopeBias
correctedAcceleration = rawAcceleration - calibratedAccelerometerBias
```

### 9.2 Isolated spike rejection

Use a short median or Hampel filter:

- Initial window: 3-7 samples
- Compare the center value with the local median
- Estimate local spread using MAD
- Replace only clear isolated outliers

Do not use a large window that can erase real turnaround peaks or explosive movement.

### 9.3 Orientation and gravity

Use the platform-provided gravity-free acceleration when available, but also record gravity-inclusive acceleration.

Validate gravity removal by confirming that linear acceleration approaches zero while stationary. If platform output is insufficient:

1. Fuse acceleration and rotation into orientation.
2. Represent orientation as a quaternion.
3. Rotate acceleration into a stable exercise/world coordinate frame.
4. Remove gravity.
5. Project linear acceleration onto the calibrated exercise axis.

```text
exerciseAcceleration = dot(worldLinearAcceleration, exerciseAxis)
```

Do not use acceleration magnitude as the main rep signal. Magnitude removes direction and makes impacts, walking, and reracking easier to misclassify.

### 9.4 Low-pass filtering

Start with:

- Causal second-order Butterworth filter
- Cutoff frequency of 8-10 Hz
- Coefficients derived from the observed sample rate

During validation, compare cutoff values from 5-15 Hz. Select the configuration that suppresses vibration while preserving phase transitions and meaningful peaks.

Track:

- Noise reduction
- Filter delay
- Peak attenuation
- Rep-detection effect

Initial live-latency target: less than approximately 50-100 ms.

### 9.5 Separate processing signals

Maintain separate signals for:

- Low-frequency repetition segmentation
- Less aggressively filtered peak acceleration
- Rotation and placement-change detection
- Raw diagnostics

One filtered series should not drive every calculation.

---

## 10. Repetition Detection

Use an exercise-aware finite-state machine rather than raw peak counting.

```text
IDLE
  -> ECCENTRIC_STARTED
  -> ECCENTRIC_ACTIVE
  -> TURNAROUND
  -> CONCENTRIC_ACTIVE
  -> LOCKOUT
  -> REP_COMPLETED
  -> IDLE
```

Exercise profiles may reverse the phase order for exercises that begin concentrically.

### 10.1 Transition signals

State transitions may use:

- Filtered projected acceleration
- Estimated velocity direction
- Angular velocity
- Movement energy
- Time above adaptive thresholds
- Return to baseline
- Hysteresis

Initial plausibility constraints:

| Constraint | Starting range |
|---|---:|
| Full repetition duration | 0.5-10 seconds |
| Minimum phase duration | 150-250 ms |
| Post-rep refractory period | 150-300 ms |
| Movement amplitude | Derived from calibration/profile |

Thresholds must adapt to the calibrated noise floor:

```text
startThreshold = noiseMedian + K * noiseMAD
stopThreshold = lower hysteresis threshold
```

### 10.2 Candidate acceptance

Accept a candidate repetition only when:

- Required phases occur in a valid order
- Phase and total duration are plausible
- Movement exceeds the minimum amplitude/ROM
- Motion returns sufficiently close to baseline
- Sampling continuity is acceptable
- Phone orientation remains stable relative to the mount
- Confidence exceeds the exercise threshold

Rejected candidates remain available for diagnostics with explicit reasons.

---

## 11. Velocity Estimation

Accelerometer integration accumulates drift. Never integrate continuously across the entire workout.

For each segmented repetition:

1. Identify a stable start boundary.
2. Integrate projected acceleration only across the rep window.
3. Identify the stable end boundary.
4. Estimate accumulated velocity drift.
5. Remove the drift across the rep duration.
6. Recompute rep velocity metrics.

A basic endpoint correction is:

```text
driftSlope = finalIntegratedVelocity / repDuration

correctedVelocity(t) =
  integratedVelocity(t) - driftSlope * elapsedTime(t)
```

This enforces approximately zero velocity at the end of a complete repetition. If stable endpoints cannot be identified, velocity must be marked unreliable.

Prefer mean concentric velocity and phase duration. Peak velocity is more sensitive to vibration, filtering, and sampling rate and should receive lower confidence.

---

## 12. Range of Motion

ROM calculation is exercise-dependent.

### 12.1 Translational movements

For barbells and weight stacks:

- Integrate corrected per-rep velocity to estimate displacement.
- Use stable zero-velocity endpoints.
- Compare displacement with the calibrated full-ROM reference.

### 12.2 Rotational movements

For lever-based machines:

- Calculate orientation change.
- Report angular ROM in degrees.
- Do not convert angle into distance without machine geometry.

```ts
interface RomMetric {
  value: number;
  unit: 'meters' | 'centimeters' | 'degrees' | 'normalized';
  method: 'integrated-displacement' | 'orientation-angle';
  confidence: number;
}
```

Only show normalized ROM when a reliable reference exists:

```text
romPercent = measuredRepRom / calibratedReferenceRom * 100
```

Preserve the original value even if the UI clamps the displayed percentage.

---

## 13. Rep and Set Metrics

### 13.1 Per-repetition metrics

```ts
interface RepMetrics {
  id: string;
  index: number;

  startedAt: number;
  completedAt: number;

  eccentricDurationMs: number | null;
  concentricDurationMs: number | null;
  pauseDurationMs: number | null;
  totalDurationMs: number;

  meanConcentricVelocity: number | null;
  peakConcentricVelocity: number | null;
  meanEccentricVelocity: number | null;

  rom: RomMetric | null;
  peakAcceleration: number | null;
  movementConsistency: number;

  accepted: boolean;
  confidence: number;
  rejectionReasons: RepRejectionReason[];

  sampleQuality: {
    expectedSamples: number;
    receivedSamples: number;
    interpolatedSamples: number;
    invalidSamples: number;
  };
}
```

### 13.2 Set metrics

```ts
interface SensorSetMetrics {
  source: 'mobile-imu' | 'bluetooth-imu';
  exerciseId: string;
  placementProfileId: string;

  detectedReps: number;
  acceptedReps: number;
  rejectedCandidates: number;
  manuallyCorrectedReps: number;

  reps: RepMetrics[];

  meanConcentricVelocity: number | null;
  fastestRepVelocity: number | null;
  slowestRepVelocity: number | null;
  velocityLossPercent: number | null;

  meanRom: number | null;
  romConsistency: number | null;
  tempoConsistency: number | null;

  enteredWeightKg: number | null;
  effectiveVolumeKg: number | null;

  confidence: number;
  validForProgression: boolean;
  invalidationReasons: string[];
}
```

### 13.3 Velocity loss

Use the average of the fastest two valid repetitions among the first three valid repetitions as the reference velocity:

```text
velocityLossPercent =
  (referenceVelocity - finalValidRepVelocity)
  / referenceVelocity * 100
```

Do not calculate velocity loss when:

- There are fewer than three valid reps
- Velocity confidence is low
- Weight changes during the set
- Placement changes
- Major sample gaps occur
- The final repetition is incomplete or assisted

---

## 14. Progressive-Overload Inputs

Sensor results enhance conventional workout logging; they do not replace entered load or exercise information.

```text
effectiveVolumeKg = enteredWeightKg * acceptedRepetitions
```

```text
volumeChangePercent =
  (currentEffectiveVolume - previousEffectiveVolume)
  / previousEffectiveVolume * 100
```

Only compare sets with:

- The same exercise and equipment
- The same movement and placement profile
- Comparable ROM
- The same load units
- Adequate sensor confidence
- The same classification: warmup, working, drop, or failure set

Initial decision logic:

```text
IF target reps completed
AND ROM consistency is acceptable
AND velocity loss is within the configured exercise/goal range
AND measurement confidence is high
THEN suggest a small load increase

ELSE IF target reps completed
BUT ROM or tempo degraded
THEN maintain load

ELSE IF target reps missed
AND measurement confidence is high
THEN maintain or reduce load

ELSE
do not generate an automatic recommendation
```

Do not introduce a single opaque performance score during pipeline validation.

---

## 15. Confidence and Invalidation

Combine independent confidence categories:

```text
measurementConfidence =
  sampleQuality
  * calibrationQuality
  * placementStability
  * segmentationQuality
  * endpointQuality
```

Initial interpretation:

| Confidence | Meaning |
|---:|---|
| 0.90-1.00 | High |
| 0.75-0.89 | Usable |
| 0.50-0.74 | Manual review required |
| Below 0.50 | Reject |

Reduce confidence for:

- Missing or interpolated samples
- Saturation
- Orientation or placement shifts
- Weak movement amplitude
- Missing movement phases
- Poor stationary endpoints
- Implausible duration
- Excessive off-axis movement
- App backgrounding
- Loose attachment

Every invalid result must include machine-readable and user-readable reasons.

---

## 16. Recording and Replay

Raw recording and deterministic replay are required deliverables, not optional debugging tools.

```ts
interface SensorRecordingMetadata {
  recordingId: string;
  createdAt: string;

  phoneModel: string;
  operatingSystem: string;
  appVersion: string;

  requestedSampleRateHz: number;
  actualSampleRateHz: number;

  exerciseId: string;
  exerciseName: string;
  enteredWeightKg: number | null;
  setType: 'warmup' | 'working' | 'drop' | 'failure';

  equipment: string;
  placementDescription: string;
  phoneOrientation: string;

  expectedReps?: number;
  manuallyCountedReps?: number;

  calibration: CalibrationResult;
  pipelineConfigurationVersion: string;
}
```

A recording should contain:

- Metadata and calibration
- Raw samples
- Validated/resampled samples or enough data to regenerate them
- Pipeline configuration
- Detected events
- Manual annotations
- Final rep and set metrics

The replay tool must run raw recorded data through the current pipeline without a live sensor. This enables deterministic testing, filter comparison, threshold tuning, regression detection, and later phone-versus-Bluetooth comparison.

---

## 17. Ground-Truth Collection Protocol

### 17.1 Stationary and negative-motion tests

Record the phone:

- Stationary on a table
- Stationary on mounted equipment
- During nearby plate impacts
- During equipment loading and unloading
- During reracking
- While walking with the phone
- While moving equipment without completing a rep

Goal: characterize the noise floor and collect false-positive examples.

### 17.2 Controlled repetitions

For every supported exercise, record:

- Five slow repetitions
- Five normal repetitions
- Five fast repetitions
- Five partial repetitions
- Five repetitions with pauses
- Five intentionally bounced repetitions
- Rack/unrack without a repetition
- A stopped half-repetition
- A deliberate placement change mid-set

### 17.3 Loading conditions

- Very light load
- Moderate load
- Heavy load
- Near-failure set
- Warmup set
- Working set
- Drop set
- Long-rest and short-rest conditions

### 17.4 Device variation

Test at least:

- One recent Android phone
- One older Android phone
- One iPhone
- Multiple secure orientations and placements

Use synchronized video at 60 fps or higher for ground truth. A visible physical tap before the set can create a clear synchronization event in both video and acceleration.

---

## 18. Validation Metrics

### 18.1 Rep detection

Measure:

- True positives
- False positives
- False negatives
- Precision
- Recall
- F1 score
- Absolute count error per set

Initial constrained-exercise targets:

- Precision at least 95%
- Recall at least 95%
- No more than one count error per 20 controlled reps
- Zero false repetitions during normal rest periods

### 18.2 Phase timing

Compare detected phase boundaries with video annotations:

- Mean absolute boundary error
- Concentric-duration error
- Eccentric-duration error

Initial targets:

- Phase boundary error below 100-150 ms
- Tempo error below 10%

### 18.3 ROM

Measure:

- Repeatability within a set
- Agreement with video-derived displacement or angle
- Ability to distinguish full from partial reps

### 18.4 Velocity

Measure:

- Repeatability across controlled repetitions
- Sensitivity to intentionally slower reps
- End-of-rep residual velocity
- Agreement with video-derived mean velocity when available

Do not enable velocity-based progression decisions until repeatability is acceptable.

### 18.5 Filter performance

Measure:

- Noise reduction
- Peak attenuation
- Phase delay
- False-positive reduction
- Rep-detection accuracy
- Consistency across phone models

---

## 19. Edge-Case Matrix

| Edge case | Required behavior |
|---|---|
| Phone moves during calibration | Reject and repeat calibration |
| Sensor unavailable | Fall back to manual logging |
| Permission denied | Explain how to enable permission |
| App backgrounds mid-set | Pause or invalidate the affected interval |
| Short sample gap | Interpolate and reduce confidence |
| Large sample gap | Mark a discontinuity |
| Gap inside a rep | Reject or require manual review |
| Phone shifts orientation | Pause and recalibrate |
| Violent reracking | Do not count as a rep |
| Walking or carrying equipment | Do not count as reps |
| Partial repetition | Reject or label partial |
| Long turnaround pause | Keep one rep and record pause duration |
| Two quick impacts | Do not classify as a full cycle |
| Weight changes mid-set | Split the set or invalidate progression comparison |
| Manual count correction | Preserve detected and corrected values |
| Extremely slow rep | Accept only when full phases and ROM are present |
| Explosive rep | Preserve valid peak information |
| Sensor saturation | Reject affected metrics |
| Sampling rate changes | Recalculate filters or invalidate the segment |
| Fewer than three valid reps | Do not calculate velocity loss |
| Isometric hold | Do not invent repetitions |
| Spotter assistance | Flag unusual trajectory for review |
| Warmup set | Exclude from progression recommendations |
| Drop set | Store as a distinct load segment |

---

## 20. Workout Integration

The repository contains an older mock sensor flow in `workoutSlice` and a newer active workout logging flow. The production pipeline should integrate with the active set workflow rather than expanding the legacy mock state.

Extend the active `SetRecord` model:

```ts
interface SetRecord {
  id: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  isCompleted: boolean;

  setType?: 'warmup' | 'working' | 'drop' | 'failure';

  sensorMetrics?: SensorSetMetrics;
  sensorRepCount?: number;
  manualRepOverride?: number;
}
```

Add actions equivalent to:

```ts
startSensorSet(...)
attachSensorRep(...)
completeSensorSet(...)
attachSensorMetrics(...)
correctSensorRepCount(...)
invalidateSensorMetrics(...)
```

The application must distinguish values that are:

- Sensor detected
- Manually corrected
- Manually entered
- Rejected because confidence was insufficient

Manual workout logging must remain available when the sensor is unavailable or invalid.

---

## 21. User Flow

### Before a set

- Select `Use phone motion sensor`
- Confirm the sensor is available
- Confirm the phone is securely mounted
- Confirm exercise, equipment, placement, set type, and load
- Run calibration
- Display calibration quality

### During a set

- Display or announce live accepted rep count
- Show sensor-quality warnings
- Provide optional audio feedback
- Allow the user to stop the set

Audio feedback is important because the phone may be mounted where its screen is not safely accessible.

### After a set

- Show detected and accepted repetitions
- Show rejected candidates and reasons
- Allow manual correction
- Show mean velocity and velocity loss when valid
- Show ROM and tempo consistency
- Show measurement confidence
- Indicate whether the set is eligible for progression analysis

---

## 22. Delivery Phases

### Phase 1: Acquisition

- Install and configure `expo-sensors`
- Implement `MobileImuAdapter`
- Handle permissions and availability
- Capture timestamped samples
- Measure observed sample rate
- Build the basic Sensor Lab screen

### Phase 2: Recording and replay

- Record raw sessions and metadata
- Add manual annotations
- Export recordings
- Replay recordings through a stub pipeline
- Collect stationary and negative-motion datasets

### Phase 3: Preprocessing

- Implement calibration and bias correction
- Validate samples
- Resample onto a uniform time grid
- Implement spike rejection
- Implement low-pass filtering
- Visualize raw versus filtered signals

### Phase 4: Segmentation

- Define exercise profiles
- Calibrate dominant movement axis
- Implement the rep state machine
- Add candidate acceptance and rejection
- Add rejection reasons and confidence

### Phase 5: Metrics

- Calculate phase timing and tempo
- Calculate ROM
- Estimate per-rep velocity
- Calculate velocity loss
- Calculate consistency and effective volume

### Phase 6: Workout integration

- Connect the pipeline to active workout sets
- Add automatic rep population
- Add manual correction
- Persist set summaries
- Determine progression eligibility

### Phase 7: Validation

- Build annotated datasets
- Add deterministic replay tests
- Generate accuracy reports
- Compare filter configurations
- Test across phones, placements, exercises, and loads
- Tune profiles and thresholds without hard-coding one global sensitivity

### Phase 8: Bluetooth migration readiness

- Freeze and document the normalized sample contract
- Define the expected BLE packet fields
- Test a fake Bluetooth adapter using recorded data
- Confirm the pipeline has no direct dependency on `expo-sensors`
- Replace only the adapter when Bluetooth hardware becomes available

---

## 23. Completion Criteria

The phone IMU prototype is complete when:

- Raw recordings can be captured and replayed deterministically.
- Calibration rejects moving or unstable placement.
- Filtering reduces noise without destroying rep transitions.
- Full repetitions are detected reliably for selected exercises.
- Reracking, impacts, walking, and rest do not create repetitions.
- Partial repetitions are identified or rejected.
- Tempo and phase durations agree reasonably with annotated video.
- Estimated velocity returns near zero at valid rep boundaries.
- Velocity-loss calculations are repeatable.
- Every result includes confidence and rejection reasons.
- Sensor summaries attach to active workout sets.
- Manual logging remains fully functional.
- The processing pipeline can accept the future Bluetooth adapter unchanged.

---

## 24. References

- [Expo DeviceMotion](https://docs.expo.dev/versions/latest/sdk/devicemotion/)
- [Expo Sensors](https://docs.expo.dev/versions/latest/sdk/sensors/)
- [Validation of an Automatic Inertial Sensor-Based Methodology for Detailed Barbell Velocity Monitoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC9784026/)
- [Validity and Reliability of the Inertial Measurement Unit for Barbell Velocity Assessments](https://pmc.ncbi.nlm.nih.gov/articles/PMC8038306/)
- [The Acute and Chronic Effects of Implementing Velocity Loss Thresholds During Resistance Training](https://pmc.ncbi.nlm.nih.gov/articles/PMC9807551/)
- [Gpath Sensor](https://getgpath.com/pages/sensor)
- [Gpath Tracking and Metrics](https://getgpath.com/pages/tracking)
