import { SamplingSnapshot } from '../diagnostics/SamplingDiagnostics';
import { RawImuSample, SensorSource } from './sensor.types';

export type RecordingSetType = 'noise' | 'warmup' | 'working' | 'drop' | 'failure' | 'negative-test';

export interface SensorRecordingMetadata {
  appVersion: string;
  pipelineVersion: string;
  phoneModel: string;
  operatingSystem: string;
  operatingSystemVersion?: string;
  source: SensorSource;
  requestedIntervalMs: number;
  observedRateHz?: number;
  exerciseId?: string;
  exerciseName?: string;
  equipment?: string;
  enteredWeightKg?: number;
  setType?: RecordingSetType;
  placementDescription: string;
  phoneOrientation: string;
  testerNotes?: string;
}

export type RecordingAnnotation =
  | { type: 'rep-marker'; timestampMs: number; label?: string }
  | { type: 'rep-window'; startedAtMs: number; completedAtMs: number; quality: 'full' | 'partial' | 'assisted' | 'invalid'; label?: string }
  | { type: 'event'; timestampMs: number; event: 'rack' | 'unrack' | 'impact' | 'walk' | 'mount-shift' | 'pause' | 'weight-change'; label?: string };

export interface RecordingIntegrity {
  complete: boolean;
  sampleCount: number;
  durationMs: number;
  firstTimestampMs: number | null;
  lastTimestampMs: number | null;
  duplicateTimestamps: number;
  backwardTimestamps: number;
  largeGaps: number;
  missingFieldSamples: number;
  checksum?: string;
  warnings: string[];
}

export interface SensorRecording {
  schemaVersion: 1;
  recordingId: string;
  createdAt: string;
  finalizedAt: string | null;
  metadata: SensorRecordingMetadata;
  samples: RawImuSample[];
  annotations: RecordingAnnotation[];
  acquisitionSummary: SamplingSnapshot;
  integrity: RecordingIntegrity;
}

export type ReplayMode =
  | { kind: 'original-timing' }
  | { kind: 'speed'; multiplier: number }
  | { kind: 'step' }
  | { kind: 'immediate' };

export interface RecordingIndexEntry {
  recordingId: string;
  createdAt: string;
  finalizedAt: string | null;
  exerciseName?: string;
  sampleCount: number;
  durationMs: number;
  complete: boolean;
}
