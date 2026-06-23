import { SensorRecording, SensorRecordingMetadata } from '../types/recording.types';

export function validateRecordingMetadata(metadata: SensorRecordingMetadata): string[] {
  const errors: string[] = [];
  const present = (value: unknown) => typeof value === 'string' && value.trim().length > 0;
  if (!present(metadata.appVersion)) errors.push('App version is required.');
  if (!present(metadata.pipelineVersion)) errors.push('Pipeline version is required.');
  if (!present(metadata.phoneModel)) errors.push('Phone model is required.');
  if (!present(metadata.operatingSystem)) errors.push('Operating system is required.');
  if (!present(metadata.placementDescription)) errors.push('Placement description is required.');
  if (!present(metadata.phoneOrientation)) errors.push('Phone orientation is required.');
  if (!Number.isFinite(metadata.requestedIntervalMs) || metadata.requestedIntervalMs <= 0) errors.push('Requested interval must be positive.');
  return errors;
}

export function validateRecording(value: unknown): asserts value is SensorRecording {
  if (!value || typeof value !== 'object') throw new Error('Recording must be an object.');
  const recording = value as Partial<SensorRecording>;
  if (recording.schemaVersion !== 1) throw new Error(`Unsupported recording schema: ${String(recording.schemaVersion)}`);
  if (!recording.recordingId || !recording.createdAt) throw new Error('Recording identity is missing.');
  if (!recording.metadata || validateRecordingMetadata(recording.metadata).length) throw new Error('Recording metadata is invalid.');
  if (!Array.isArray(recording.samples) || !Array.isArray(recording.annotations)) throw new Error('Recording samples or annotations are invalid.');
  const finite = (candidate: unknown) => typeof candidate === 'number' && Number.isFinite(candidate);
  const vector = (candidate: unknown) => {
    if (!candidate || typeof candidate !== 'object') return false;
    const value3 = candidate as { x?: unknown; y?: unknown; z?: unknown };
    return finite(value3.x) && finite(value3.y) && finite(value3.z);
  };
  recording.samples.forEach((sample, index) => {
    if (!sample || typeof sample !== 'object') throw new Error(`Sample ${index} is invalid.`);
    if (sample.schemaVersion !== 1 || sample.source !== recording.metadata!.source) throw new Error(`Sample ${index} has an invalid schema or source.`);
    if (!finite(sample.sensorTimestampMs) || !finite(sample.receivedTimestampMs)) throw new Error(`Sample ${index} has invalid timestamps.`);
    if (!vector(sample.acceleration) || !vector(sample.rotationRate)) throw new Error(`Sample ${index} has invalid required vectors.`);
    if (sample.accelerationIncludingGravity !== undefined && !vector(sample.accelerationIncludingGravity)) throw new Error(`Sample ${index} has invalid gravity acceleration.`);
  });
  recording.annotations.forEach((annotation, index) => {
    if (!annotation || typeof annotation !== 'object' || !['rep-marker', 'rep-window', 'event'].includes(annotation.type)) {
      throw new Error(`Annotation ${index} is invalid.`);
    }
    if (annotation.type === 'rep-window') {
      if (!finite(annotation.startedAtMs) || !finite(annotation.completedAtMs) || annotation.completedAtMs < annotation.startedAtMs) throw new Error(`Annotation ${index} has an invalid window.`);
    } else if (!finite(annotation.timestampMs)) throw new Error(`Annotation ${index} has an invalid timestamp.`);
  });
  if (!recording.acquisitionSummary || typeof recording.acquisitionSummary !== 'object') throw new Error('Acquisition summary is missing.');
  if (!recording.integrity || recording.integrity.sampleCount !== recording.samples.length) throw new Error('Recording integrity does not match its samples.');
  if (recording.integrity.complete && recording.finalizedAt === null) throw new Error('A complete recording must have a finalization time.');
}
