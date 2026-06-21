import { SensorAdapter } from '../adapters/SensorAdapter';
import { SamplingDiagnostics } from '../diagnostics/SamplingDiagnostics';
import { RecordingAnnotation, RecordingIntegrity, SensorRecording, SensorRecordingMetadata } from '../types/recording.types';
import { RawImuSample, SensorSubscription } from '../types/sensor.types';
import { validateRecordingMetadata } from './recordingValidation';
import { appendActiveRecordingBatch, beginActiveRecording } from './recordingStorage';

const BATCH_SIZE = 100;
let activeRecorder: SensorRecorder | undefined;
let idCounter = 0;

const cloneSample = (sample: RawImuSample): RawImuSample => ({
  ...sample,
  acceleration: { ...sample.acceleration },
  accelerationIncludingGravity: sample.accelerationIncludingGravity ? { ...sample.accelerationIncludingGravity } : undefined,
  rotationRate: { ...sample.rotationRate },
  orientation: sample.orientation ? { ...sample.orientation } : undefined,
});

function checksum(samples: RawImuSample[]): string {
  const text = JSON.stringify(samples);
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export class SensorRecorder {
  private batches: RawImuSample[][] = [];
  private currentBatch: RawImuSample[] = [];
  private annotations: RecordingAnnotation[] = [];
  private diagnostics = new SamplingDiagnostics();
  private subscription?: SensorSubscription;
  private metadata?: SensorRecordingMetadata;
  private recordingId?: string;
  private createdAt?: string;
  private active = false;
  private firstTimestampMs?: number;
  private lastTimestampMs?: number;
  private journalQueue: Promise<void> = Promise.resolve();

  constructor(private readonly adapter: SensorAdapter) {}

  get isRecording(): boolean { return this.active; }
  get sampleCount(): number { return this.batches.length * BATCH_SIZE + this.currentBatch.length; }
  get durationMs(): number {
    return this.firstTimestampMs !== undefined && this.lastTimestampMs !== undefined
      ? this.lastTimestampMs - this.firstTimestampMs
      : 0;
  }

  async start(metadata: SensorRecordingMetadata): Promise<void> {
    const errors = validateRecordingMetadata(metadata);
    if (errors.length) throw new Error(errors.join(' '));
    if (this.active) return;
    if (activeRecorder && activeRecorder !== this) throw new Error('Another sensor recorder is already active.');
    this.reset();
    this.metadata = { ...metadata };
    this.createdAt = new Date().toISOString();
    this.recordingId = `${Date.now().toString(36)}-${(idCounter++).toString(36)}`;
    this.active = true;
    activeRecorder = this;
    try {
      await beginActiveRecording(this.recordingId, this.createdAt, this.metadata);
      this.subscription = this.adapter.subscribe((sample) => this.capture(sample));
    } catch (error) {
      this.active = false;
      if (activeRecorder === this) activeRecorder = undefined;
      throw error;
    }
  }

  annotate(annotation: RecordingAnnotation): void {
    if (!this.active) throw new Error('Cannot annotate an inactive recording.');
    this.annotations.push({ ...annotation });
  }

  addRepMarker(label?: string): void {
    const timestampMs = this.lastTimestampMs;
    if (timestampMs === undefined) throw new Error('A sample is required before adding a marker.');
    this.annotate({ type: 'rep-marker', timestampMs, label });
  }

  finalize(): Promise<SensorRecording> { return this.finish(true); }
  interrupt(warning = 'Recording was interrupted before finalization.'): Promise<SensorRecording> {
    return this.finish(false, warning);
  }

  private capture(sample: RawImuSample): void {
    const copy = cloneSample(sample);
    this.firstTimestampMs ??= copy.sensorTimestampMs;
    this.lastTimestampMs = copy.sensorTimestampMs;
    this.currentBatch.push(copy);
    this.diagnostics.add(copy);
    if (this.currentBatch.length >= BATCH_SIZE) {
      const batch = this.currentBatch;
      const batchIndex = this.batches.length;
      this.batches.push(batch);
      this.currentBatch = [];
      const recordingId = this.recordingId!;
      this.journalQueue = this.journalQueue.then(() => appendActiveRecordingBatch(recordingId, batchIndex, batch));
    }
  }

  private async finish(complete: boolean, warning?: string): Promise<SensorRecording> {
    if (!this.active || !this.metadata || !this.recordingId || !this.createdAt) throw new Error('Recorder is not active.');
    this.subscription?.unsubscribe();
    this.subscription = undefined;
    this.active = false;
    if (activeRecorder === this) activeRecorder = undefined;
    if (this.currentBatch.length) {
      const batch = this.currentBatch.map(cloneSample);
      const batchIndex = this.batches.length;
      this.journalQueue = this.journalQueue.then(() => appendActiveRecordingBatch(this.recordingId!, batchIndex, batch));
    }
    await this.journalQueue;
    const samples = this.allSamples();
    const integrity = this.buildIntegrity(samples, complete, warning);
    return {
      schemaVersion: 1,
      recordingId: this.recordingId,
      createdAt: this.createdAt,
      finalizedAt: complete ? new Date().toISOString() : null,
      metadata: { ...this.metadata, observedRateHz: this.diagnostics.snapshot().observedRateHz },
      samples,
      annotations: this.annotations.map((annotation) => ({ ...annotation })),
      acquisitionSummary: this.diagnostics.snapshot(),
      integrity,
    };
  }

  private buildIntegrity(samples: RawImuSample[], complete: boolean, warning?: string): RecordingIntegrity {
    let duplicates = 0;
    let backwards = 0;
    let largeGaps = 0;
    let missing = 0;
    const threshold = Math.max(100, (this.metadata?.requestedIntervalMs ?? 10) * 3);
    samples.forEach((sample, index) => {
      if (!sample.accelerationIncludingGravity || !sample.orientation) missing += 1;
      if (index === 0) return;
      const interval = sample.sensorTimestampMs - samples[index - 1].sensorTimestampMs;
      if (interval === 0) duplicates += 1;
      if (interval < 0) backwards += 1;
      if (interval > threshold) largeGaps += 1;
    });
    const warnings = warning ? [warning] : [];
    if (!samples.length) warnings.push('Recording contains no samples.');
    if (backwards) warnings.push('Recording contains backward timestamps.');
    if (largeGaps) warnings.push('Recording contains large sampling gaps.');
    return {
      complete,
      sampleCount: samples.length,
      durationMs: samples.length > 1 ? samples.at(-1)!.sensorTimestampMs - samples[0].sensorTimestampMs : 0,
      firstTimestampMs: samples[0]?.sensorTimestampMs ?? null,
      lastTimestampMs: samples.at(-1)?.sensorTimestampMs ?? null,
      duplicateTimestamps: duplicates,
      backwardTimestamps: backwards,
      largeGaps,
      missingFieldSamples: missing,
      checksum: checksum(samples),
      warnings,
    };
  }

  private allSamples(): RawImuSample[] { return [...this.batches.flat(), ...this.currentBatch].map(cloneSample); }
  private reset(): void {
    this.batches = [];
    this.currentBatch = [];
    this.annotations = [];
    this.diagnostics.clear();
    this.firstTimestampMs = undefined;
    this.lastTimestampMs = undefined;
    this.journalQueue = Promise.resolve();
  }
}
