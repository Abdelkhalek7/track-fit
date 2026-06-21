export interface FilterConfiguration {
  version: string;
  sampleRateHz: number;
  segmentationCutoffHz: number;
  metricCutoffHz: number;
  rotationCutoffHz: number;
  order: 2;
  spikeWindowSamples: number;
  spikeMadMultiplier: number;
  spikeMinimumMad: number;
  spikeMaxConsecutiveReplacements: number;
  shortGapMultiplier: number;
  largeGapMultiplier: number;
}

export const DEFAULT_FILTER_CONFIGURATION: FilterConfiguration = {
  version: 'preprocessing-v1',
  sampleRateHz: 100,
  segmentationCutoffHz: 8,
  metricCutoffHz: 12,
  rotationCutoffHz: 10,
  order: 2,
  spikeWindowSamples: 7,
  spikeMadMultiplier: 4.5,
  spikeMinimumMad: 0.05,
  spikeMaxConsecutiveReplacements: 2,
  shortGapMultiplier: 2,
  largeGapMultiplier: 5,
};
