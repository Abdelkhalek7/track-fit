import { RepRejectionReason } from './segmentation.types';
import { SensorSource } from './sensor.types';

export type ProgressionInvalidationReason =
  | 'low-set-confidence' | 'invalid-calibration' | 'placement-shift'
  | 'sampling-discontinuity' | 'insufficient-valid-reps' | 'missing-load'
  | 'load-changed' | 'rom-not-comparable' | 'exercise-profile-changed'
  | 'warmup-set' | 'manual-review-required';

export interface MetricConfidenceBreakdown {
  segmentation: number;
  sampling: number;
  calibration: number;
  placement: number;
  endpoints: number;
  velocity?: number;
  rom?: number;
}

export interface VelocityDiagnostics {
  initialVelocityAssumptionMps: 0;
  startEndpointConfidence: number;
  rawFinalResidualVelocityMps: number;
  appliedCorrectionMps: number;
  samplesUsed: number;
  interpolatedSampleRatio: number;
  endpointConfidence: number;
}

export interface RomMetric {
  value: number;
  unit: 'meters' | 'centimeters' | 'degrees' | 'normalized';
  method: 'integrated-displacement' | 'orientation-angle';
  referenceValue?: number;
  normalizedPercent?: number;
  confidence: number;
}

export interface RepMetrics {
  schemaVersion: 1;
  pipelineVersion: string;
  profileVersion: string;
  repId: string;
  index: number;
  startedAtMs: number;
  completedAtMs: number;
  eccentricDurationMs: number | null;
  concentricDurationMs: number | null;
  pauseDurationMs: number | null;
  totalDurationMs: number;
  meanConcentricVelocityMps: number | null;
  peakConcentricVelocityMps: number | null;
  meanEccentricVelocityMps: number | null;
  velocityDiagnostics: VelocityDiagnostics | null;
  rom: RomMetric | null;
  peakAccelerationMps2: number | null;
  offAxisRatio: number;
  accepted: boolean;
  confidence: number;
  confidenceBreakdown: MetricConfidenceBreakdown;
  rejectionReasons: RepRejectionReason[];
}

export interface SensorSetMetrics {
  schemaVersion: 1;
  pipelineVersion: string;
  source: SensorSource;
  exerciseId: string;
  equipment: string;
  exerciseProfileVersion: string;
  placementProfileId: string;
  detectedCandidates: number;
  acceptedReps: number;
  rejectedCandidates: number;
  manualRepOverride?: number;
  reps: RepMetrics[];
  meanConcentricVelocityMps: number | null;
  fastestRepVelocityMps: number | null;
  slowestRepVelocityMps: number | null;
  velocityLossPercent: number | null;
  meanRom: number | null;
  romConsistency: number | null;
  tempoConsistency: number | null;
  consistencyRepCount: number;
  enteredWeightKg: number | null;
  effectiveVolumeKg: number | null;
  confirmedVolumeKg: number | null;
  confidence: number;
  validForProgression: boolean;
  invalidationReasons: ProgressionInvalidationReason[];
}

export interface SetMetricContext {
  pipelineVersion: string;
  source: SensorSource;
  placementProfileId: string;
  enteredWeightKg: number | null;
  manualRepOverride?: number;
  calibrationValid: boolean;
  placementShifted?: boolean;
  loadChanged?: boolean;
  profileChanged?: boolean;
  interrupted?: boolean;
  warmupSet?: boolean;
  manualReviewRequired?: boolean;
  minimumSetConfidence?: number;
}
