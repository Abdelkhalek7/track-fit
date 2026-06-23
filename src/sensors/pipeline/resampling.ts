import { Vector3 } from '../types/sensor.types';
import { ResampledImuSample, ValidatedImuSample } from '../types/processedSample.types';
import { lerp } from './vectorMath';

const interpolateOptionalVector = (a: Vector3 | undefined, b: Vector3 | undefined, ratio: number) => a && b ? lerp(a, b, ratio) : undefined;
const asResampled = (sample: ValidatedImuSample, discontinuityBefore = sample.discontinuityBefore): ResampledImuSample => ({
  schemaVersion: sample.schemaVersion,
  source: sample.source,
  sequence: sample.sequence,
  sensorTimestampMs: sample.sensorTimestampMs,
  receivedTimestampMs: sample.receivedTimestampMs,
  acceleration: { ...sample.acceleration },
  accelerationIncludingGravity: sample.accelerationIncludingGravity ? { ...sample.accelerationIncludingGravity } : undefined,
  rotationRate: { ...sample.rotationRate },
  orientation: sample.orientation ? { ...sample.orientation } : undefined,
  interpolated: false,
  discontinuityBefore,
  warnings: [...sample.warnings],
});

export function resampleUniform(samples: ValidatedImuSample[], sampleRateHz: number, largeGapMs = 50): ResampledImuSample[] {
  if (!Number.isFinite(sampleRateHz) || sampleRateHz <= 0) throw new Error('Sample rate must be positive.');
  const intervalMs = 1000 / sampleRateHz;
  let pendingDiscontinuity = false;
  const valid: ValidatedImuSample[] = [];
  samples.forEach((sample) => {
    pendingDiscontinuity ||= sample.discontinuityBefore;
    if (!sample.valid) return;
    valid.push(pendingDiscontinuity ? { ...sample, discontinuityBefore: true } : sample);
    pendingDiscontinuity = false;
  });
  if (!valid.length) return [];
  const result: ResampledImuSample[] = [asResampled(valid[0], true)];
  let previous = valid[0];
  let nextGridTime = previous.sensorTimestampMs + intervalMs;

  for (const current of valid.slice(1)) {
    const gap = current.sensorTimestampMs - previous.sensorTimestampMs;
    if (current.discontinuityBefore || gap <= 0 || gap > largeGapMs) {
      result.push(asResampled(current, true));
      previous = current;
      nextGridTime = current.sensorTimestampMs + intervalMs;
      continue;
    }
    while (nextGridTime < current.sensorTimestampMs - intervalMs * 0.01) {
      const ratio = (nextGridTime - previous.sensorTimestampMs) / gap;
      const orientation = previous.orientation && current.orientation ? {
        alpha: previous.orientation.alpha + (current.orientation.alpha - previous.orientation.alpha) * ratio,
        beta: previous.orientation.beta + (current.orientation.beta - previous.orientation.beta) * ratio,
        gamma: previous.orientation.gamma + (current.orientation.gamma - previous.orientation.gamma) * ratio,
      } : undefined;
      result.push({
        schemaVersion: 1,
        source: current.source,
        sensorTimestampMs: nextGridTime,
        receivedTimestampMs: previous.receivedTimestampMs + (current.receivedTimestampMs - previous.receivedTimestampMs) * ratio,
        acceleration: lerp(previous.acceleration, current.acceleration, ratio),
        accelerationIncludingGravity: interpolateOptionalVector(previous.accelerationIncludingGravity, current.accelerationIncludingGravity, ratio),
        rotationRate: lerp(previous.rotationRate, current.rotationRate, ratio),
        orientation,
        interpolated: true,
        sourceTimestampRange: [previous.sensorTimestampMs, current.sensorTimestampMs],
        discontinuityBefore: false,
        warnings: ['INTERPOLATED'],
      });
      nextGridTime += intervalMs;
    }
    if (Math.abs(current.sensorTimestampMs - nextGridTime) <= intervalMs * 0.01) {
      result.push(asResampled(current));
      nextGridTime += intervalMs;
    }
    previous = current;
  }
  return result;
}
