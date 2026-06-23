import { Quaternion } from './calibration.types';
import { ProcessedImuSample } from './processedSample.types';

export type MovementPhase = 'idle' | 'eccentric' | 'turnaround' | 'concentric' | 'lockout';
export type RepDetectorState = 'IDLE' | 'FIRST_PHASE' | 'TURNAROUND' | 'SECOND_PHASE' | 'ENDPOINT' | 'REFRACTORY' | 'RECALIBRATION_REQUIRED';
export type RepRejectionReason =
  | 'too-short' | 'too-long' | 'phase-too-short' | 'missing-turnaround'
  | 'missing-return-phase' | 'insufficient-amplitude' | 'partial-range'
  | 'did-not-return-to-baseline' | 'excessive-off-axis-motion'
  | 'sampling-discontinuity' | 'sensor-saturation' | 'placement-shift'
  | 'calibration-invalid' | 'low-confidence' | 'interrupted';

export interface ExerciseSensorProfile {
  version: string;
  exerciseId: string;
  equipment: 'weight-stack' | 'smith-machine' | 'barbell';
  phaseOrder: 'eccentric-first' | 'concentric-first';
  movementModel: 'translation' | 'rotation';
  minRepDurationMs: number;
  maxRepDurationMs: number;
  minPhaseDurationMs: number;
  maxPauseDurationMs: number;
  refractoryPeriodMs: number;
  motionStartDurationMs: number;
  motionStopDurationMs: number;
  minimumAmplitude: number;
  maximumOffAxisRatio: number;
  returnToBaselineTolerance: number;
  placementShiftDegrees: number;
  minimumConfidence: number;
  thresholdMultipliers: { motionStartMad: number; motionStopMad: number; turnaroundMad: number };
}

export interface PlacementProfile {
  version: string;
  id: string;
  location: 'phone-armband' | 'phone-pocket' | 'machine-carriage' | 'barbell';
  secureMountRequired: boolean;
  maximumOrientationShiftDegrees: number;
}

export interface AdaptiveThresholds { motionStart: number; motionStop: number; turnaround: number }
export interface MotionFeatures {
  timestampMs: number;
  primarySignal: number;
  velocityTrend: number;
  displacementProxy: number;
  motionEnergy: number;
  rotationMagnitude: number;
  offAxisRatio: number;
  orientation?: Quaternion;
}
export interface PhaseWindow { phase: MovementPhase; startedAtMs: number; endedAtMs: number; amplitude: number }
export interface RepConfidenceBreakdown {
  calibration: number;
  continuity: number;
  phaseCompleteness: number;
  duration: number;
  amplitude: number;
  baselineReturn: number;
  offAxis: number;
  endpointStability: number;
}
export interface RepCandidate {
  id: string;
  exerciseProfileVersion: string;
  startedAtMs: number;
  turnaroundAtMs?: number;
  completedAtMs?: number;
  firstPhase: PhaseWindow;
  turnaround?: PhaseWindow;
  secondPhase?: PhaseWindow;
  preStartSamples: ProcessedImuSample[];
  samples: ProcessedImuSample[];
  discontinuities: number;
  offAxisRatio: number;
  amplitude: number;
  baselineReturnError?: number;
  accepted: boolean;
  confidence: number;
  confidenceBreakdown: RepConfidenceBreakdown;
  rejectionReasons: RepRejectionReason[];
}
export interface RepDetectorSnapshot {
  state: RepDetectorState;
  phase: MovementPhase;
  thresholds: AdaptiveThresholds;
  activeDurationMs: number;
  placementShifted: boolean;
}
