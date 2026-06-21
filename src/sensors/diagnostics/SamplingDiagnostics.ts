import { DIAGNOSTIC_WINDOW_SIZE } from '../constants';
import { RawImuSample } from '../types/sensor.types';

export interface SamplingSnapshot {
  windowStartedAtMs: number;
  sampleCount: number;
  observedRateHz: number;
  meanIntervalMs: number;
  medianIntervalMs: number;
  p95IntervalMs: number;
  minIntervalMs: number;
  maxIntervalMs: number;
  intervalStdDevMs: number;
  duplicateTimestamps: number;
  backwardTimestamps: number;
  missingFields: number;
  meanCallbackLagMs?: number;
}

const emptySnapshot = (startedAt: number): SamplingSnapshot => ({
  windowStartedAtMs: startedAt,
  sampleCount: 0,
  observedRateHz: 0,
  meanIntervalMs: 0,
  medianIntervalMs: 0,
  p95IntervalMs: 0,
  minIntervalMs: 0,
  maxIntervalMs: 0,
  intervalStdDevMs: 0,
  duplicateTimestamps: 0,
  backwardTimestamps: 0,
  missingFields: 0,
});

export class SamplingDiagnostics {
  private samples: RawImuSample[] = [];
  private startedAtMs = Date.now();
  private duplicateTimestamps = 0;
  private backwardTimestamps = 0;
  private missingFields = 0;

  add(sample: RawImuSample): void {
    const previous = this.samples.at(-1);
    if (previous && sample.sensorTimestampMs === previous.sensorTimestampMs) this.duplicateTimestamps += 1;
    if (previous && sample.sensorTimestampMs < previous.sensorTimestampMs) this.backwardTimestamps += 1;
    if (!sample.accelerationIncludingGravity || !sample.orientation) this.missingFields += 1;
    this.samples.push(sample);
    if (this.samples.length > DIAGNOSTIC_WINDOW_SIZE) this.samples.shift();
  }

  clear(nowMs = Date.now()): void {
    this.samples = [];
    this.startedAtMs = nowMs;
    this.duplicateTimestamps = 0;
    this.backwardTimestamps = 0;
    this.missingFields = 0;
  }

  snapshot(): SamplingSnapshot {
    if (this.samples.length === 0) return emptySnapshot(this.startedAtMs);
    const intervals = this.samples.slice(1).map((sample, index) => sample.sensorTimestampMs - this.samples[index].sensorTimestampMs);
    const validIntervals = intervals.filter((value) => value >= 0).sort((a, b) => a - b);
    const mean = validIntervals.length ? validIntervals.reduce((sum, value) => sum + value, 0) / validIntervals.length : 0;
    const variance = validIntervals.length ? validIntervals.reduce((sum, value) => sum + (value - mean) ** 2, 0) / validIntervals.length : 0;
    const lags = this.samples.map((sample) => sample.receivedTimestampMs - sample.sensorTimestampMs).filter((lag) => Number.isFinite(lag) && Math.abs(lag) < 60_000);
    const percentile = (fraction: number) => validIntervals[Math.min(validIntervals.length - 1, Math.ceil(validIntervals.length * fraction) - 1)] ?? 0;

    return {
      windowStartedAtMs: this.startedAtMs,
      sampleCount: this.samples.length,
      observedRateHz: mean > 0 ? 1000 / mean : 0,
      meanIntervalMs: mean,
      medianIntervalMs: percentile(0.5),
      p95IntervalMs: percentile(0.95),
      minIntervalMs: validIntervals[0] ?? 0,
      maxIntervalMs: validIntervals.at(-1) ?? 0,
      intervalStdDevMs: Math.sqrt(variance),
      duplicateTimestamps: this.duplicateTimestamps,
      backwardTimestamps: this.backwardTimestamps,
      missingFields: this.missingFields,
      meanCallbackLagMs: lags.length ? lags.reduce((sum, value) => sum + value, 0) / lags.length : undefined,
    };
  }
}
