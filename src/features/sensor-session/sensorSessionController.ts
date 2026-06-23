import type { CalibrationResult } from '../../sensors/types/calibration.types';
import type { SensorSetMetrics } from '../../sensors/types/metrics.types';
import type { RawImuSample } from '../../sensors/types/sensor.types';
import type { ExerciseSensorProfile } from '../../sensors/types/segmentation.types';
import { calibrateStationary } from '../../sensors/pipeline/calibration';
import { PreprocessingPipeline } from '../../sensors/pipeline/preprocessingPipeline';
import { segmentRepetitions } from '../../sensors/pipeline/motionSegmentation';
import { calculateSetMetrics } from '../../sensors/pipeline/setMetricsCalculator';

export interface SensorSetControllerOptions {
  profile: ExerciseSensorProfile;
  placementProfileId: string;
  enteredWeightKg: number | null;
  setType?: 'warmup' | 'working' | 'drop' | 'failure';
}

/** Owns high-frequency samples. They never enter React or Redux state. */
export class SensorSessionController {
  private calibrationSamples: RawImuSample[] = [];
  private captureSamples: RawImuSample[] = [];
  private calibration: CalibrationResult | null = null;
  private readonly liveAcceptedRepStarts = new Set<number>();

  constructor(private readonly options: SensorSetControllerOptions) {}

  beginCalibration(): void { this.calibrationSamples = []; this.calibration = null; }
  addCalibrationSample(sample: RawImuSample): void { this.calibrationSamples.push(sample); }
  completeCalibration(): CalibrationResult {
    this.calibration = calibrateStationary(this.calibrationSamples);
    return this.calibration;
  }
  beginCapture(): void {
    if (!this.calibration?.valid) throw new Error('A valid calibration is required before capture.');
    this.captureSamples = [];
    this.liveAcceptedRepStarts.clear();
  }
  addCaptureSample(sample: RawImuSample): void { this.captureSamples.push(sample); }
  get capturedSampleCount(): number { return this.captureSamples.length; }
  estimateAcceptedRepCount(): number {
    if (!this.calibration?.valid || this.captureSamples.length < 2) return 0;
    const latestTimestamp = this.captureSamples.at(-1)!.sensorTimestampMs;
    const windowDurationMs = this.options.profile.maxRepDurationMs
      + this.options.profile.refractoryPeriodMs + 1000;
    const firstWindowIndex = this.captureSamples.findIndex(
      (sample) => sample.sensorTimestampMs >= latestTimestamp - windowDurationMs,
    );
    const window = this.captureSamples.slice(Math.max(0, firstWindowIndex));
    const pipeline = new PreprocessingPipeline(this.calibration);
    const candidates = segmentRepetitions(pipeline.process(window), this.options.profile, this.calibration);
    candidates.filter((candidate) => candidate.accepted).forEach((candidate) => {
      this.liveAcceptedRepStarts.add(candidate.startedAtMs);
    });
    return this.liveAcceptedRepStarts.size;
  }
  finalize(options: { manualRepOverride?: number; interrupted?: boolean } = {}): SensorSetMetrics {
    if (!this.calibration?.valid) throw new Error('Cannot process without a valid calibration.');
    return this.buildMetrics(options);
  }
  private buildMetrics(options: { manualRepOverride?: number; interrupted?: boolean } = {}): SensorSetMetrics {
    if (!this.calibration) throw new Error('Cannot process without calibration.');
    const pipeline = new PreprocessingPipeline(this.calibration);
    const candidates = segmentRepetitions(pipeline.process(this.captureSamples), this.options.profile, this.calibration);
    return calculateSetMetrics(candidates, this.options.profile, {
      pipelineVersion: pipeline.version,
      source: this.captureSamples[0]?.source ?? 'mobile-imu',
      placementProfileId: this.options.placementProfileId,
      enteredWeightKg: this.options.enteredWeightKg,
      manualRepOverride: options.manualRepOverride,
      calibrationValid: true,
      interrupted: options.interrupted,
      warmupSet: this.options.setType === 'warmup',
      manualReviewRequired: options.manualRepOverride !== undefined,
    }, this.calibration.quality);
  }
  dispose(): void {
    this.calibrationSamples = []; this.captureSamples = []; this.calibration = null;
    this.liveAcceptedRepStarts.clear();
  }
}
