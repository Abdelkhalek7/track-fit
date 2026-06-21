import { Vector3 } from '../types/sensor.types';

export class ButterworthLowPass {
  private x1 = 0; private x2 = 0; private y1 = 0; private y2 = 0;
  private readonly b0: number; private readonly b1: number; private readonly b2: number;
  private readonly a1: number; private readonly a2: number;

  constructor(sampleRateHz: number, cutoffHz: number) {
    if (sampleRateHz <= 0 || cutoffHz <= 0 || cutoffHz >= sampleRateHz / 2) throw new Error('Invalid low-pass filter frequencies.');
    const k = Math.tan(Math.PI * cutoffHz / sampleRateHz);
    const norm = 1 / (1 + Math.SQRT2 * k + k * k);
    this.b0 = k * k * norm;
    this.b1 = 2 * this.b0;
    this.b2 = this.b0;
    this.a1 = 2 * (k * k - 1) * norm;
    this.a2 = (1 - Math.SQRT2 * k + k * k) * norm;
  }

  reset(initialValue = 0): void { this.x1 = initialValue; this.x2 = initialValue; this.y1 = initialValue; this.y2 = initialValue; }
  update(value: number): number {
    const output = this.b0 * value + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = value; this.y2 = this.y1; this.y1 = output;
    return output;
  }
}

export class ButterworthVectorLowPass {
  private readonly x: ButterworthLowPass; private readonly y: ButterworthLowPass; private readonly z: ButterworthLowPass;
  constructor(sampleRateHz: number, cutoffHz: number) {
    this.x = new ButterworthLowPass(sampleRateHz, cutoffHz);
    this.y = new ButterworthLowPass(sampleRateHz, cutoffHz);
    this.z = new ButterworthLowPass(sampleRateHz, cutoffHz);
  }
  reset(value: Vector3 = { x: 0, y: 0, z: 0 }): void { this.x.reset(value.x); this.y.reset(value.y); this.z.reset(value.z); }
  update(value: Vector3): Vector3 { return { x: this.x.update(value.x), y: this.y.update(value.y), z: this.z.update(value.z) }; }
}
