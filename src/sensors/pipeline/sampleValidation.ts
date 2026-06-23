import { RawImuSample } from '../types/sensor.types';
import { SensorWarning, ValidatedImuSample } from '../types/processedSample.types';
import { finiteVector, magnitude } from './vectorMath';

export interface SampleValidationOptions {
  nominalIntervalMs?: number;
  sessionStartedAtMs?: number;
  sessionEndedAtMs?: number;
  shortGapMultiplier?: number;
  largeGapMultiplier?: number;
}

const median = (values: number[]) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

export function validateSamples(samples: RawImuSample[], options: SampleValidationOptions = {}): ValidatedImuSample[] {
  const positiveIntervals = samples.slice(1)
    .map((sample, index) => sample.sensorTimestampMs - samples[index].sensorTimestampMs)
    .filter((value) => value > 0);
  const nominal = options.nominalIntervalMs ?? (median(positiveIntervals) || 10);
  const shortThreshold = nominal * (options.shortGapMultiplier ?? 2);
  const largeThreshold = nominal * (options.largeGapMultiplier ?? 5);

  return samples.map((sample, index) => {
    const warnings: SensorWarning[] = [];
    const deltaTimeMs = index ? sample.sensorTimestampMs - samples[index - 1].sensorTimestampMs : null;
    let valid = sample.schemaVersion === 1
      && Number.isFinite(sample.sensorTimestampMs)
      && Number.isFinite(sample.receivedTimestampMs)
      && finiteVector(sample.acceleration)
      && finiteVector(sample.rotationRate);
    if (!valid) warnings.push('NON_FINITE_VALUE');
    if (finiteVector(sample.acceleration) && magnitude(sample.acceleration) > 200) { warnings.push('ACCELERATION_OUT_OF_RANGE'); valid = false; }
    if (finiteVector(sample.rotationRate) && magnitude(sample.rotationRate) > 2000) { warnings.push('ROTATION_OUT_OF_RANGE'); valid = false; }
    if (sample.orientation && [sample.orientation.alpha, sample.orientation.beta, sample.orientation.gamma].some((value) => !Number.isFinite(value) || Math.abs(value) > Math.PI * 2)) {
      warnings.push('ORIENTATION_OUT_OF_RANGE'); valid = false;
    }
    if ((options.sessionStartedAtMs !== undefined && sample.sensorTimestampMs < options.sessionStartedAtMs)
      || (options.sessionEndedAtMs !== undefined && sample.sensorTimestampMs > options.sessionEndedAtMs)) valid = false;
    let discontinuityBefore = false;
    if (deltaTimeMs === 0) { warnings.push('DUPLICATE_TIMESTAMP'); valid = false; }
    else if (deltaTimeMs !== null && deltaTimeMs < 0) { warnings.push('BACKWARD_TIMESTAMP'); valid = false; discontinuityBefore = true; }
    else if (deltaTimeMs !== null && deltaTimeMs > largeThreshold) { warnings.push('LARGE_GAP'); discontinuityBefore = true; }
    else if (deltaTimeMs !== null && deltaTimeMs >= shortThreshold) warnings.push('SHORT_GAP');
    return { ...sample, deltaTimeMs, valid, warnings, discontinuityBefore };
  });
}
