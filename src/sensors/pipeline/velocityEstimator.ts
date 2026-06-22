import { ProcessedImuSample } from '../types/processedSample.types';
import { VelocityDiagnostics } from '../types/metrics.types';

export interface VelocityEstimate {
  valid: boolean;
  timestampsMs: number[];
  correctedVelocityMps: number[];
  diagnostics: VelocityDiagnostics;
  confidence: number;
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export function estimateRepVelocity(samples: ProcessedImuSample[], preStartSamples: ProcessedImuSample[] = [], maximumCorrectionMps = 0.35): VelocityEstimate | null {
  if (samples.length < 2) return null;
  const velocities = [0];
  for (let index = 1; index < samples.length; index += 1) {
    const dt = (samples[index].timestampMs - samples[index - 1].timestampMs) / 1000;
    if (!(dt > 0) || samples[index].discontinuityBefore) return null;
    const a0 = samples[index - 1].primaryAccelerationForMetrics;
    const a1 = samples[index].primaryAccelerationForMetrics;
    velocities.push(velocities[index - 1] + (a0 + a1) * 0.5 * dt);
  }
  const durationSeconds = (samples.at(-1)!.timestampMs - samples[0].timestampMs) / 1000;
  if (!(durationSeconds > 0)) return null;
  const residual = velocities.at(-1)!;
  const corrected = velocities.map((velocity, index) => {
    const elapsed = (samples[index].timestampMs - samples[0].timestampMs) / 1000;
    return velocity - residual * elapsed / durationSeconds;
  });
  const interpolatedRatio = samples.filter((sample) => sample.interpolated).length / samples.length;
  const restDurationMs = preStartSamples.length > 1 ? preStartSamples.at(-1)!.timestampMs - preStartSamples[0].timestampMs : 0;
  const restAcceleration = preStartSamples.length
    ? Math.max(...preStartSamples.map((sample) => Math.abs(sample.primaryAccelerationForMetrics))) : Infinity;
  const startEndpointConfidence = preStartSamples.some((sample) => sample.discontinuityBefore) || restDurationMs < 80
    ? 0 : clamp01(1 - restAcceleration / 0.15);
  const correctionScore = clamp01(1 - Math.abs(residual) / maximumCorrectionMps);
  const endpointConfidence = Math.min(startEndpointConfidence, correctionScore);
  const samplingConfidence = clamp01(1 - interpolatedRatio);
  return {
    valid: Math.abs(residual) <= maximumCorrectionMps && startEndpointConfidence >= 0.6 && samplingConfidence >= 0.6,
    timestampsMs: samples.map((sample) => sample.timestampMs),
    correctedVelocityMps: corrected,
    confidence: endpointConfidence * samplingConfidence,
    diagnostics: {
      initialVelocityAssumptionMps: 0,
      startEndpointConfidence,
      rawFinalResidualVelocityMps: residual,
      appliedCorrectionMps: Math.abs(residual),
      samplesUsed: samples.length,
      interpolatedSampleRatio: interpolatedRatio,
      endpointConfidence,
    },
  };
}

export function meanAbsoluteVelocityInWindow(estimate: VelocityEstimate, startMs: number, endMs: number): number | null {
  const values = estimate.correctedVelocityMps.filter((_, index) => estimate.timestampsMs[index] >= startMs && estimate.timestampsMs[index] <= endMs);
  return values.length ? values.reduce((sum, value) => sum + Math.abs(value), 0) / values.length : null;
}

export function peakAbsoluteVelocityInWindow(estimate: VelocityEstimate, startMs: number, endMs: number): number | null {
  const values = estimate.correctedVelocityMps.filter((_, index) => estimate.timestampsMs[index] >= startMs && estimate.timestampsMs[index] <= endMs);
  return values.length ? Math.max(...values.map(Math.abs)) : null;
}
