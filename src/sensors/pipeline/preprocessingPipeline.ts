import { CalibrationResult } from '../types/calibration.types';
import { ProcessedImuSample, SensorWarning } from '../types/processedSample.types';
import { RawImuSample, Vector3 } from '../types/sensor.types';
import { projectExerciseFrame, toWorldFrame } from './coordinateTransform';
import { DEFAULT_FILTER_CONFIGURATION, FilterConfiguration } from './filterConfiguration';
import { ButterworthLowPass, ButterworthVectorLowPass } from './lowPassFilter';
import { OrientationEstimator, PlatformOrientationEstimator } from './orientation';
import { resampleUniform } from './resampling';
import { validateSamples } from './sampleValidation';
import { HampelVectorFilter } from './spikeFilter';
import { subtract } from './vectorMath';

export class PreprocessingPipeline {
  readonly version: string;
  private readonly spikeFilter: HampelVectorFilter;
  private readonly segmentationFilter: ButterworthLowPass;
  private readonly metricFilter: ButterworthLowPass;
  private readonly rotationFilter: ButterworthVectorLowPass;
  private readonly orientationEstimator: OrientationEstimator;
  private readonly primaryAxis: Vector3;

  constructor(
    private readonly calibration: CalibrationResult,
    private readonly configuration: FilterConfiguration = DEFAULT_FILTER_CONFIGURATION,
    orientationEstimator: OrientationEstimator = new PlatformOrientationEstimator(),
  ) {
    if (!calibration.valid) throw new Error(`Calibration is invalid: ${calibration.rejectionReasons.join(', ')}`);
    this.version = [
      configuration.version,
      `${configuration.sampleRateHz}Hz`,
      `seg${configuration.segmentationCutoffHz}`,
      `metric${configuration.metricCutoffHz}`,
      `rot${configuration.rotationCutoffHz}`,
      `spike${configuration.spikeWindowSamples}x${configuration.spikeMadMultiplier}`,
    ].join(':');
    this.spikeFilter = new HampelVectorFilter(
      configuration.spikeWindowSamples,
      configuration.spikeMadMultiplier,
      configuration.spikeMinimumMad,
      configuration.spikeMaxConsecutiveReplacements,
    );
    this.segmentationFilter = new ButterworthLowPass(configuration.sampleRateHz, configuration.segmentationCutoffHz);
    this.metricFilter = new ButterworthLowPass(configuration.sampleRateHz, configuration.metricCutoffHz);
    this.rotationFilter = new ButterworthVectorLowPass(configuration.sampleRateHz, configuration.rotationCutoffHz);
    this.orientationEstimator = orientationEstimator;
    this.orientationEstimator.reset(calibration);
    const deviceAxis = calibration.movementAxis ?? { x: 0, y: 0, z: 1 };
    this.primaryAxis = toWorldFrame(deviceAxis, calibration.initialOrientation);
  }

  get estimatedSegmentationDelayMs(): number {
    return 1000 * this.configuration.order / (2 * Math.PI * this.configuration.segmentationCutoffHz);
  }

  process(samples: RawImuSample[]): ProcessedImuSample[] {
    const nominalIntervalMs = 1000 / this.configuration.sampleRateHz;
    const validated = validateSamples(samples, {
      nominalIntervalMs,
      shortGapMultiplier: this.configuration.shortGapMultiplier,
      largeGapMultiplier: this.configuration.largeGapMultiplier,
    });
    const resampled = resampleUniform(
      validated,
      this.configuration.sampleRateHz,
      nominalIntervalMs * this.configuration.largeGapMultiplier,
    );
    const corrected = resampled.map((sample) => subtract(sample.acceleration, this.calibration.accelerometerBias));
    const spikeResults: ReturnType<HampelVectorFilter['filterSeries']> = [];
    let segmentStart = 0;
    for (let index = 1; index <= resampled.length; index += 1) {
      if (index === resampled.length || resampled[index].discontinuityBefore) {
        spikeResults.push(...this.spikeFilter.filterSeries(corrected.slice(segmentStart, index)));
        segmentStart = index;
      }
    }
    const output: ProcessedImuSample[] = [];
    for (const [index, sample] of resampled.entries()) {
      const warnings: SensorWarning[] = [...sample.warnings];
      if (sample.discontinuityBefore) this.resetFilters();
      const spike = spikeResults[index];
      if (spike.modified) warnings.push('SPIKE_REPLACED');
      if (spike.corrupt) warnings.push('CORRUPT_SPIKE_INTERVAL');
      const orientation = this.orientationEstimator.update(sample);
      const linearAccelerationWorld = toWorldFrame(spike.value, orientation.quaternion);
      const projection = projectExerciseFrame(linearAccelerationWorld, this.primaryAxis);
      const correctedRotation = subtract(sample.rotationRate, this.calibration.gyroscopeBias);
      if (sample.discontinuityBefore) {
        this.segmentationFilter.reset(projection.primaryAcceleration);
        this.metricFilter.reset(projection.primaryAcceleration);
        this.rotationFilter.reset(correctedRotation);
      }
      const primaryAcceleration = this.segmentationFilter.update(projection.primaryAcceleration);
      const primaryAccelerationForMetrics = this.metricFilter.update(projection.primaryAcceleration);
      const rotationRate = this.rotationFilter.update(correctedRotation);
      const warningPenalty = Math.min(0.7, warnings.length * 0.1);
      output.push({
        timestampMs: sample.sensorTimestampMs,
        source: sample.source,
        linearAccelerationWorld,
        primaryAcceleration,
        primaryAccelerationForMetrics,
        offAxisAcceleration: projection.offAxisAcceleration,
        rotationRate,
        orientation: orientation.quaternion,
        interpolated: sample.interpolated,
        modifiedBySpikeFilter: spike.modified,
        discontinuityBefore: sample.discontinuityBefore,
        quality: Math.max(0, this.calibration.quality * Math.max(0.4, orientation.confidence) - warningPenalty),
        warnings,
      });
    }
    return output;
  }

  private resetFilters(): void {
    this.segmentationFilter.reset();
    this.metricFilter.reset();
    this.rotationFilter.reset();
    this.orientationEstimator.reset(this.calibration);
  }
}
