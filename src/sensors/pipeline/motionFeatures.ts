import { ProcessedImuSample } from '../types/processedSample.types';
import { MotionFeatures } from '../types/segmentation.types';
import { magnitude } from './vectorMath';

export class StreamingMotionFeatures {
  private previousTimestamp?: number;
  private velocity = 0;
  private displacement = 0;
  private readonly energyWindow: number[] = [];
  private rotationAxis?: 'x' | 'y' | 'z';

  constructor(
    private readonly movementModel: 'translation' | 'rotation' = 'translation',
    private readonly rotationAxisLockThreshold = 0.01,
  ) {}

  update(sample: ProcessedImuSample): MotionFeatures {
    if (sample.discontinuityBefore) this.reset();
    const dt = this.previousTimestamp === undefined ? 0 : Math.max(0, Math.min(0.1, (sample.timestampMs - this.previousTimestamp) / 1000));
    const signal = this.primarySignal(sample);
    if (this.movementModel === 'rotation') this.velocity = signal;
    else this.velocity += signal * dt;
    this.displacement += this.velocity * dt;
    const energy = signal ** 2;
    this.energyWindow.push(energy);
    if (this.energyWindow.length > 12) this.energyWindow.shift();
    this.previousTimestamp = sample.timestampMs;
    return {
      timestampMs: sample.timestampMs, primarySignal: signal,
      velocityTrend: this.velocity, displacementProxy: this.displacement,
      motionEnergy: Math.sqrt(this.energyWindow.reduce((sum, value) => sum + value, 0) / this.energyWindow.length),
      rotationMagnitude: magnitude(sample.rotationRate),
      offAxisRatio: this.offAxisRatio(sample, signal),
      orientation: sample.orientation,
    };
  }

  dampAtRest(): void { this.velocity *= 0.75; if (Math.abs(this.velocity) < 0.005) this.velocity = 0; }
  reset(): void { this.previousTimestamp = undefined; this.velocity = 0; this.displacement = 0; this.energyWindow.length = 0; this.rotationAxis = undefined; }

  private primarySignal(sample: ProcessedImuSample): number {
    if (this.movementModel === 'translation') return sample.primaryAcceleration;
    if (!this.rotationAxis && magnitude(sample.rotationRate) >= this.rotationAxisLockThreshold) {
      this.rotationAxis = (['x', 'y', 'z'] as const).reduce((best, axis) =>
        Math.abs(sample.rotationRate[axis]) > Math.abs(sample.rotationRate[best]) ? axis : best, 'x');
    }
    return this.rotationAxis ? sample.rotationRate[this.rotationAxis] : 0;
  }

  private offAxisRatio(sample: ProcessedImuSample, signal: number): number {
    if (this.movementModel === 'translation') return Math.abs(sample.offAxisAcceleration) / Math.max(0.05, Math.abs(signal));
    if (!this.rotationAxis) return 0;
    const offAxisSquared = (['x', 'y', 'z'] as const)
      .filter((axis) => axis !== this.rotationAxis)
      .reduce((sum, axis) => sum + sample.rotationRate[axis] ** 2, 0);
    return Math.sqrt(offAxisSquared) / Math.max(0.05, Math.abs(signal));
  }
}
