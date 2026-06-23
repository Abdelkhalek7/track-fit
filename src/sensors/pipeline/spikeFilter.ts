import { Vector3 } from '../types/sensor.types';

// Offline, centered filtering lets us distinguish isolated spikes from motion runs.

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
};

export interface SpikeFilterResult { value: Vector3; modified: boolean; corrupt: boolean }

export class HampelVectorFilter {
  constructor(
    private readonly windowSize: number,
    private readonly multiplier: number,
    private readonly minimumMad: number,
    private readonly maximumConsecutive: number,
  ) {
    if (windowSize < 3 || windowSize % 2 === 0) throw new Error('Spike window must be an odd number of at least 3.');
  }

  filterSeries(values: Vector3[]): SpikeFilterResult[] {
    const halfWindow = Math.floor(this.windowSize / 2);
    const candidates = values.map((value, index) => {
      const baseline = values
        .slice(Math.max(0, index - halfWindow), Math.min(values.length, index + halfWindow + 1))
        .filter((_, localIndex) => Math.max(0, index - halfWindow) + localIndex !== index);
      if (baseline.length < 3) return { candidate: false, replacement: { ...value } };
      const replacement = { ...value };
      let candidate = false;
      (['x', 'y', 'z'] as const).forEach((axis) => {
        const center = median(baseline.map((item) => item[axis]));
        const mad = Math.max(this.minimumMad, median(baseline.map((item) => Math.abs(item[axis] - center))));
        if (Math.abs(value[axis] - center) > this.multiplier * 1.4826 * mad) {
          replacement[axis] = center;
          candidate = true;
        }
      });
      return { candidate, replacement };
    });

    const results = values.map((value) => ({ value: { ...value }, modified: false, corrupt: false }));
    let index = 0;
    while (index < candidates.length) {
      if (!candidates[index].candidate) { index += 1; continue; }
      const startedAt = index;
      while (index < candidates.length && candidates[index].candidate) index += 1;
      const runLength = index - startedAt;
      for (let runIndex = startedAt; runIndex < index; runIndex += 1) {
        if (runLength <= this.maximumConsecutive) {
          results[runIndex] = { value: candidates[runIndex].replacement, modified: true, corrupt: false };
        } else {
          results[runIndex] = { value: { ...values[runIndex] }, modified: false, corrupt: true };
        }
      }
    }
    return results;
  }
}
