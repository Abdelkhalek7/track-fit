import { SensorAdapter } from '../adapters/SensorAdapter';
import { ReplayMode, SensorRecording } from '../types/recording.types';
import { AcquisitionState, RawImuSample, SensorLifecycleEvent, SensorStartOptions, SensorSubscription } from '../types/sensor.types';

const cloneSample = (sample: RawImuSample): RawImuSample => ({
  ...sample,
  acceleration: { ...sample.acceleration },
  accelerationIncludingGravity: sample.accelerationIncludingGravity ? { ...sample.accelerationIncludingGravity } : undefined,
  rotationRate: { ...sample.rotationRate },
  orientation: sample.orientation ? { ...sample.orientation } : undefined,
});

export class SensorReplay implements SensorAdapter {
  readonly source;
  private listeners = new Set<(sample: RawImuSample) => void>();
  private lifecycleListeners = new Set<(event: SensorLifecycleEvent) => void>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private state: AcquisitionState = 'READY';
  private mode: ReplayMode = { kind: 'immediate' };
  private cursor = 0;
  private generation = 0;

  constructor(private readonly recording: SensorRecording) { this.source = recording.metadata.source; }
  isAvailable(): Promise<boolean> { return Promise.resolve(true); }
  requestPermission(): Promise<boolean> { return Promise.resolve(true); }
  setMode(mode: ReplayMode): void { this.mode = mode; }

  async start(_options: SensorStartOptions): Promise<void> { await this.startReplay(this.mode); }

  async startReplay(mode: ReplayMode): Promise<void> {
    await this.stop();
    this.mode = mode;
    this.cursor = 0;
    this.generation += 1;
    this.transition('STREAMING');
    if (mode.kind === 'step') return;
    if (mode.kind === 'immediate') {
      const generation = this.generation;
      for (let index = 0; index < this.recording.samples.length; index += 250) {
        if (generation !== this.generation) return;
        this.recording.samples.slice(index, index + 250).forEach((sample) => this.emit(sample));
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
      this.transition('STOPPED');
      return;
    }
    const multiplier = mode.kind === 'speed' ? mode.multiplier : 1;
    if (!Number.isFinite(multiplier) || multiplier <= 0) throw new Error('Replay multiplier must be positive.');
    this.scheduleNextTimedSample(multiplier, this.generation);
  }

  private scheduleNextTimedSample(multiplier: number, generation: number): void {
    if (generation !== this.generation) return;
    const sample = this.recording.samples[this.cursor];
    if (!sample) { this.transition('STOPPED'); return; }
    const previous = this.recording.samples[this.cursor - 1];
    const delay = previous ? Math.max(0, (sample.sensorTimestampMs - previous.sensorTimestampMs) / multiplier) : 0;
      const timer = setTimeout(() => {
        this.timers.delete(timer);
        if (generation !== this.generation) return;
        this.emit(sample);
        this.cursor += 1;
        this.scheduleNextTimedSample(multiplier, generation);
      }, delay);
      this.timers.add(timer);
  }

  step(): boolean {
    if (this.mode.kind !== 'step' || this.state !== 'STREAMING') return false;
    const sample = this.recording.samples[this.cursor++];
    if (!sample) { this.transition('STOPPED'); return false; }
    this.emit(sample);
    if (this.cursor >= this.recording.samples.length) this.transition('STOPPED');
    return true;
  }

  subscribe(listener: (sample: RawImuSample) => void): SensorSubscription {
    this.listeners.add(listener);
    return { unsubscribe: () => this.listeners.delete(listener) };
  }
  subscribeToLifecycle(listener: (event: SensorLifecycleEvent) => void): SensorSubscription {
    this.lifecycleListeners.add(listener);
    listener({ state: this.state });
    return { unsubscribe: () => this.lifecycleListeners.delete(listener) };
  }
  async stop(): Promise<void> {
    this.generation += 1;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.transition('STOPPED');
  }
  private emit(sample: RawImuSample): void { this.listeners.forEach((listener) => listener(cloneSample(sample))); }
  private transition(state: AcquisitionState): void {
    this.state = state;
    this.lifecycleListeners.forEach((listener) => listener({ state }));
  }
}
