import { RomMetric } from '../types/metrics.types';
import { ProcessedImuSample } from '../types/processedSample.types';
import { VelocityEstimate } from './velocityEstimator';

export function estimateTranslationRom(samples: ProcessedImuSample[], velocity: VelocityEstimate): RomMetric | null {
  if (!velocity.valid || samples.length !== velocity.correctedVelocityMps.length) return null;
  let position = 0;
  let minimum = 0;
  let maximum = 0;
  for (let index = 1; index < samples.length; index += 1) {
    const dt = (samples[index].timestampMs - samples[index - 1].timestampMs) / 1000;
    position += (velocity.correctedVelocityMps[index - 1] + velocity.correctedVelocityMps[index]) * 0.5 * dt;
    minimum = Math.min(minimum, position);
    maximum = Math.max(maximum, position);
  }
  return { value: maximum - minimum, unit: 'meters', method: 'integrated-displacement', confidence: velocity.confidence };
}

export function estimateRotationRom(samples: ProcessedImuSample[], confidence: number): RomMetric | null {
  if (samples.length < 2 || samples.some((sample) => sample.discontinuityBefore)) return null;
  const axes = ['x', 'y', 'z'] as const;
  const axis = axes.reduce((best, candidate) => {
    const candidateEnergy = samples.reduce((sum, sample) => sum + sample.rotationRate[candidate] ** 2, 0);
    const bestEnergy = samples.reduce((sum, sample) => sum + sample.rotationRate[best] ** 2, 0);
    return candidateEnergy > bestEnergy ? candidate : best;
  }, 'x');
  let angle = 0;
  let minimum = 0;
  let maximum = 0;
  for (let index = 1; index < samples.length; index += 1) {
    const dt = (samples[index].timestampMs - samples[index - 1].timestampMs) / 1000;
    if (!(dt > 0)) return null;
    angle += (samples[index - 1].rotationRate[axis] + samples[index].rotationRate[axis]) * 0.5 * dt;
    minimum = Math.min(minimum, angle);
    maximum = Math.max(maximum, angle);
  }
  return { value: maximum - minimum, unit: 'degrees', method: 'orientation-angle', confidence };
}
