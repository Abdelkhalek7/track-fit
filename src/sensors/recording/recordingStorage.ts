import AsyncStorage from '@react-native-async-storage/async-storage';
import { SamplingDiagnostics } from '../diagnostics/SamplingDiagnostics';
import { RawImuSample } from '../types/sensor.types';
import { RecordingIndexEntry, RecordingIntegrity, SensorRecording, SensorRecordingMetadata } from '../types/recording.types';
import { decodeRecording, encodeRecording } from './recordingCodec';

const INDEX_KEY = '@fit_app/imu_recording_index_v1';
const ACTIVE_INDEX_KEY = '@fit_app/imu_active_recording_index_v1';
const FINAL_BATCH_SIZE = 500;
const legacyRecordingKey = (id: string) => `@fit_app/imu_recording_v1/${id}`;
const headerKey = (id: string) => `@fit_app/imu_recording_header_v1/${id}`;
const batchKey = (id: string, index: number) => `@fit_app/imu_recording_batch_v1/${id}/${index}`;
const activeHeaderKey = (id: string) => `@fit_app/imu_active_header_v1/${id}`;
const activeBatchKey = (id: string, index: number) => `@fit_app/imu_active_batch_v1/${id}/${index}`;

interface StoredHeader { recording: Omit<SensorRecording, 'samples'>; batchCount: number }
interface ActiveHeader {
  recordingId: string;
  createdAt: string;
  metadata: SensorRecordingMetadata;
  batchCount: number;
}

const toIndexEntry = (recording: SensorRecording): RecordingIndexEntry => ({
  recordingId: recording.recordingId,
  createdAt: recording.createdAt,
  finalizedAt: recording.finalizedAt,
  exerciseName: recording.metadata.exerciseName,
  sampleCount: recording.integrity.sampleCount,
  durationMs: recording.integrity.durationMs,
  complete: recording.integrity.complete,
});

async function readStringList(key: string): Promise<string[]> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) as string[] : [];
}

export async function listRecordings(): Promise<RecordingIndexEntry[]> {
  const raw = await AsyncStorage.getItem(INDEX_KEY);
  return raw ? JSON.parse(raw) as RecordingIndexEntry[] : [];
}

export async function saveRecording(recording: SensorRecording): Promise<void> {
  const batches: RawImuSample[][] = [];
  for (let index = 0; index < recording.samples.length; index += FINAL_BATCH_SIZE) {
    batches.push(recording.samples.slice(index, index + FINAL_BATCH_SIZE));
  }
  if (batches.length) {
    await AsyncStorage.multiSet(batches.map((batch, index) => [batchKey(recording.recordingId, index), JSON.stringify(batch)]));
  }
  const stored: StoredHeader = {
    recording: { ...recording, samples: undefined } as unknown as Omit<SensorRecording, 'samples'>,
    batchCount: batches.length,
  };
  delete (stored.recording as Partial<SensorRecording>).samples;
  const index = (await listRecordings()).filter((item) => item.recordingId !== recording.recordingId);
  index.unshift(toIndexEntry(recording));
  await AsyncStorage.multiSet([
    [headerKey(recording.recordingId), JSON.stringify(stored)],
    [INDEX_KEY, JSON.stringify(index)],
  ]);
  await AsyncStorage.removeItem(legacyRecordingKey(recording.recordingId));
  await clearActiveRecording(recording.recordingId);
}

export async function loadRecording(id: string): Promise<SensorRecording> {
  const rawHeader = await AsyncStorage.getItem(headerKey(id));
  if (!rawHeader) {
    const legacy = await AsyncStorage.getItem(legacyRecordingKey(id));
    if (!legacy) throw new Error('Recording was not found.');
    return decodeRecording(legacy);
  }
  const stored = JSON.parse(rawHeader) as StoredHeader;
  const values = stored.batchCount
    ? await AsyncStorage.multiGet(Array.from({ length: stored.batchCount }, (_, index) => batchKey(id, index)))
    : [];
  const samples = values.flatMap(([, raw]) => raw ? JSON.parse(raw) as RawImuSample[] : []);
  const recording = { ...stored.recording, samples } as SensorRecording;
  return decodeRecording(encodeRecording(recording));
}

export async function deleteRecording(id: string): Promise<void> {
  const rawHeader = await AsyncStorage.getItem(headerKey(id));
  const batchCount = rawHeader ? (JSON.parse(rawHeader) as StoredHeader).batchCount : 0;
  const index = (await listRecordings()).filter((item) => item.recordingId !== id);
  await AsyncStorage.setItem(INDEX_KEY, JSON.stringify(index));
  await AsyncStorage.multiRemove([
    headerKey(id),
    legacyRecordingKey(id),
    ...Array.from({ length: batchCount }, (_, indexValue) => batchKey(id, indexValue)),
  ]);
}

export async function exportRecording(id: string): Promise<string> { return encodeRecording(await loadRecording(id)); }
export async function importRecording(encoded: string): Promise<SensorRecording> {
  const recording = decodeRecording(encoded);
  await saveRecording(recording);
  return recording;
}

export async function beginActiveRecording(recordingId: string, createdAt: string, metadata: SensorRecordingMetadata): Promise<void> {
  const ids = (await readStringList(ACTIVE_INDEX_KEY)).filter((id) => id !== recordingId);
  ids.push(recordingId);
  const header: ActiveHeader = { recordingId, createdAt, metadata, batchCount: 0 };
  await AsyncStorage.multiSet([
    [activeHeaderKey(recordingId), JSON.stringify(header)],
    [ACTIVE_INDEX_KEY, JSON.stringify(ids)],
  ]);
}

export async function appendActiveRecordingBatch(recordingId: string, index: number, samples: RawImuSample[]): Promise<void> {
  const raw = await AsyncStorage.getItem(activeHeaderKey(recordingId));
  if (!raw) return;
  const header = JSON.parse(raw) as ActiveHeader;
  header.batchCount = Math.max(header.batchCount, index + 1);
  await AsyncStorage.multiSet([
    [activeBatchKey(recordingId, index), JSON.stringify(samples)],
    [activeHeaderKey(recordingId), JSON.stringify(header)],
  ]);
}

export async function clearActiveRecording(recordingId: string): Promise<void> {
  const raw = await AsyncStorage.getItem(activeHeaderKey(recordingId));
  const batchCount = raw ? (JSON.parse(raw) as ActiveHeader).batchCount : 0;
  const ids = (await readStringList(ACTIVE_INDEX_KEY)).filter((id) => id !== recordingId);
  await AsyncStorage.setItem(ACTIVE_INDEX_KEY, JSON.stringify(ids));
  await AsyncStorage.multiRemove([
    activeHeaderKey(recordingId),
    ...Array.from({ length: batchCount }, (_, index) => activeBatchKey(recordingId, index)),
  ]);
}

function recoveredIntegrity(samples: RawImuSample[]): RecordingIntegrity {
  let duplicateTimestamps = 0;
  let backwardTimestamps = 0;
  let missingFieldSamples = 0;
  samples.forEach((sample, index) => {
    if (!sample.accelerationIncludingGravity || !sample.orientation) missingFieldSamples += 1;
    if (index && sample.sensorTimestampMs === samples[index - 1].sensorTimestampMs) duplicateTimestamps += 1;
    if (index && sample.sensorTimestampMs < samples[index - 1].sensorTimestampMs) backwardTimestamps += 1;
  });
  return {
    complete: false,
    sampleCount: samples.length,
    durationMs: samples.length > 1 ? samples.at(-1)!.sensorTimestampMs - samples[0].sensorTimestampMs : 0,
    firstTimestampMs: samples[0]?.sensorTimestampMs ?? null,
    lastTimestampMs: samples.at(-1)?.sensorTimestampMs ?? null,
    duplicateTimestamps,
    backwardTimestamps,
    largeGaps: 0,
    missingFieldSamples,
    warnings: ['Recovered after the app closed before finalization.'],
  };
}

export async function recoverInterruptedRecordings(): Promise<number> {
  const ids = await readStringList(ACTIVE_INDEX_KEY);
  let recovered = 0;
  for (const id of ids) {
    // A finalized header is the commit marker. If the app closed between that
    // commit and journal cleanup, preserve the finalized recording.
    if (await AsyncStorage.getItem(headerKey(id))) {
      await clearActiveRecording(id);
      continue;
    }
    const raw = await AsyncStorage.getItem(activeHeaderKey(id));
    if (!raw) continue;
    const header = JSON.parse(raw) as ActiveHeader;
    const values = header.batchCount
      ? await AsyncStorage.multiGet(Array.from({ length: header.batchCount }, (_, index) => activeBatchKey(id, index)))
      : [];
    const samples = values.flatMap(([, batch]) => batch ? JSON.parse(batch) as RawImuSample[] : []);
    const diagnostics = new SamplingDiagnostics();
    samples.forEach((sample) => diagnostics.add(sample));
    const recording: SensorRecording = {
      schemaVersion: 1,
      recordingId: id,
      createdAt: header.createdAt,
      finalizedAt: null,
      metadata: { ...header.metadata, observedRateHz: diagnostics.snapshot().observedRateHz },
      samples,
      annotations: [],
      acquisitionSummary: diagnostics.snapshot(),
      integrity: recoveredIntegrity(samples),
    };
    await saveRecording(recording);
    recovered += 1;
  }
  return recovered;
}
