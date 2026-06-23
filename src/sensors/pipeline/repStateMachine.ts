import { Quaternion } from '../types/calibration.types';
import { ProcessedImuSample } from '../types/processedSample.types';
import { AdaptiveThresholds, ExerciseSensorProfile, MotionFeatures, PhaseWindow, RepCandidate, RepDetectorSnapshot, RepDetectorState } from '../types/segmentation.types';
import { StreamingMotionFeatures } from './motionFeatures';
import { assessRepCandidate } from './repAcceptance';

interface ActiveCandidate {
  id: string; startedAtMs: number; firstDirection: 1 | -1; startingDisplacement: number;
  preStartSamples: ProcessedImuSample[]; samples: ProcessedImuSample[]; features: MotionFeatures[]; discontinuities: number;
  firstPhase: PhaseWindow; turnaround?: PhaseWindow; secondPhase?: PhaseWindow;
}
const quaternionAngleDegrees = (a: Quaternion, b: Quaternion) => {
  const dot = Math.abs(a.w * b.w + a.x * b.x + a.y * b.y + a.z * b.z);
  return 2 * Math.acos(Math.min(1, dot)) * 180 / Math.PI;
};

export class RepStateMachine {
  private state: RepDetectorState = 'IDLE';
  private readonly features: StreamingMotionFeatures;
  private active?: ActiveCandidate;
  private startCrossedAt?: number;
  private pendingSamples: ProcessedImuSample[] = [];
  private pendingFeatures: MotionFeatures[] = [];
  private restSamples: ProcessedImuSample[] = [];
  private stopCrossedAt?: number;
  private refractoryUntil = 0;
  private sequence = 0;
  private placementShifted = false;

  constructor(
    private readonly profile: ExerciseSensorProfile,
    private readonly thresholds: AdaptiveThresholds,
    private readonly calibrationQuality: number,
    private readonly baselineOrientation?: Quaternion,
  ) { this.features = new StreamingMotionFeatures(profile.movementModel, thresholds.motionStart); }

  update(sample: ProcessedImuSample): RepCandidate[] {
    const feature = this.features.update(sample);
    const emitted: RepCandidate[] = [];
    if (this.checkPlacementShift(feature) && this.active) emitted.push(this.finish(feature, 'placement-shift'));
    if (this.state === 'RECALIBRATION_REQUIRED') return emitted;
    if (sample.discontinuityBefore && this.active) emitted.push(this.finish(feature, 'sampling-discontinuity'));
    if (this.state === 'REFRACTORY') {
      if (sample.timestampMs >= this.refractoryUntil && feature.motionEnergy < this.thresholds.motionStop) this.state = 'IDLE';
      return emitted;
    }
    if (this.state === 'IDLE') {
      if (feature.motionEnergy >= this.thresholds.motionStart) {
        if (this.startCrossedAt === undefined) {
          this.startCrossedAt = sample.timestampMs;
          this.pendingSamples = [];
          this.pendingFeatures = [];
        }
        this.pendingSamples.push(sample);
        this.pendingFeatures.push(feature);
      }
      else {
        this.startCrossedAt = undefined;
        this.pendingSamples = [];
        this.pendingFeatures = [];
        this.features.dampAtRest();
        this.restSamples.push(sample);
        while (this.restSamples.length > 25) this.restSamples.shift();
      }
      if (this.startCrossedAt !== undefined && sample.timestampMs - this.startCrossedAt >= this.profile.motionStartDurationMs && Math.abs(feature.velocityTrend) > 0.01) {
        const firstDirection = feature.velocityTrend >= 0 ? 1 : -1;
        const firstFeature = this.pendingFeatures[0];
        this.active = {
          id: `rep-${++this.sequence}-${this.startCrossedAt}`, startedAtMs: this.startCrossedAt, firstDirection,
          startingDisplacement: firstFeature.displacementProxy, preStartSamples: [...this.restSamples],
          samples: [...this.pendingSamples], features: [...this.pendingFeatures],
          discontinuities: this.pendingSamples.filter((value) => value.discontinuityBefore).length,
          firstPhase: { phase: this.firstPhaseName(), startedAtMs: this.startCrossedAt, endedAtMs: sample.timestampMs, amplitude: 0 },
        };
        this.pendingSamples = [];
        this.pendingFeatures = [];
        this.restSamples = [];
        this.state = 'FIRST_PHASE';
      }
      return emitted;
    }
    if (!this.active) return emitted;
    this.active.samples.push(sample); this.active.features.push(feature);
    if (sample.discontinuityBefore) this.active.discontinuities += 1;
    const elapsed = sample.timestampMs - this.active.startedAtMs;
    const signedVelocity = feature.velocityTrend * this.active.firstDirection;
    const displacement = feature.displacementProxy - this.active.startingDisplacement;
    const amplitude = Math.max(...this.active.features.map((value) => Math.abs(value.displacementProxy - this.active!.startingDisplacement)));
    if (elapsed > this.profile.maxRepDurationMs) return [this.finish(feature, 'too-long')];
    if (this.state === 'FIRST_PHASE') {
      this.active.firstPhase.endedAtMs = sample.timestampMs; this.active.firstPhase.amplitude = amplitude;
      if (signedVelocity <= this.thresholds.turnaround && amplitude >= this.profile.minimumAmplitude) {
        this.active.turnaround = { phase: 'turnaround', startedAtMs: sample.timestampMs, endedAtMs: sample.timestampMs, amplitude };
        this.state = 'TURNAROUND';
      }
    } else if (this.state === 'TURNAROUND' && this.active.turnaround) {
      this.active.turnaround.endedAtMs = sample.timestampMs;
      if (sample.timestampMs - this.active.turnaround.startedAtMs > this.profile.maxPauseDurationMs) return [this.finish(feature, 'missing-return-phase')];
      if (signedVelocity < -this.thresholds.turnaround) {
        this.active.secondPhase = { phase: this.secondPhaseName(), startedAtMs: sample.timestampMs, endedAtMs: sample.timestampMs, amplitude: 0 };
        this.state = 'SECOND_PHASE';
      }
    } else if (this.state === 'SECOND_PHASE' && this.active.secondPhase) {
      this.active.secondPhase.endedAtMs = sample.timestampMs;
      this.active.secondPhase.amplitude = amplitude;
      if (Math.abs(displacement) <= this.profile.returnToBaselineTolerance && Math.abs(feature.velocityTrend) <= this.thresholds.motionStop && amplitude >= this.profile.minimumAmplitude) {
        this.stopCrossedAt = sample.timestampMs;
        this.state = 'ENDPOINT';
      }
    } else if (this.state === 'ENDPOINT' && this.active.secondPhase) {
      this.active.secondPhase.endedAtMs = sample.timestampMs;
      if (Math.abs(displacement) > this.profile.returnToBaselineTolerance || Math.abs(feature.velocityTrend) > this.thresholds.motionStop) {
        this.stopCrossedAt = undefined;
        this.state = 'SECOND_PHASE';
      } else if (this.stopCrossedAt !== undefined && sample.timestampMs - this.stopCrossedAt >= this.profile.motionStopDurationMs) emitted.push(this.finish(feature));
    }
    return emitted;
  }

  stop(timestampMs: number): RepCandidate[] {
    if (!this.active) { this.reset(); return []; }
    const last = this.active.features.at(-1)!;
    const result = this.finish({ ...last, timestampMs }, 'interrupted');
    this.reset(); return [result];
  }

  snapshot(timestampMs: number): RepDetectorSnapshot {
    return { state: this.state, phase: this.currentPhase(), thresholds: this.thresholds,
      activeDurationMs: this.active ? timestampMs - this.active.startedAtMs : 0, placementShifted: this.placementShifted };
  }
  reset(): void { this.state = 'IDLE'; this.active = undefined; this.startCrossedAt = undefined; this.stopCrossedAt = undefined; this.pendingSamples = []; this.pendingFeatures = []; this.restSamples = []; this.placementShifted = false; this.features.reset(); }

  private finish(feature: MotionFeatures, forcedReason?: RepCandidate['rejectionReasons'][number]): RepCandidate {
    const active = this.active!;
    const displacements = active.features.map((value) => Math.abs(value.displacementProxy - active.startingDisplacement));
    const amplitude = Math.max(0, ...displacements);
    const offAxisRatio = active.features.reduce((sum, value) => sum + value.offAxisRatio, 0) / active.features.length;
    const base = {
      id: active.id, exerciseProfileVersion: this.profile.version, startedAtMs: active.startedAtMs,
      turnaroundAtMs: active.turnaround?.startedAtMs, completedAtMs: feature.timestampMs,
      firstPhase: active.firstPhase, turnaround: active.turnaround, secondPhase: active.secondPhase,
      preStartSamples: active.preStartSamples, samples: active.samples, discontinuities: active.discontinuities, offAxisRatio, amplitude,
      baselineReturnError: Math.abs(feature.displacementProxy - active.startingDisplacement),
    };
    const assessment = assessRepCandidate(base, this.profile, this.calibrationQuality, feature.velocityTrend);
    const candidate: RepCandidate = forcedReason
      ? { ...base, ...assessment, accepted: false, rejectionReasons: [...new Set([...assessment.rejectionReasons, forcedReason])] }
      : { ...base, ...assessment };
    this.active = undefined; this.startCrossedAt = undefined; this.stopCrossedAt = undefined; this.pendingSamples = []; this.pendingFeatures = [];
    if (this.placementShifted) this.state = 'RECALIBRATION_REQUIRED';
    else { this.state = 'REFRACTORY'; this.refractoryUntil = feature.timestampMs + this.profile.refractoryPeriodMs; }
    return candidate;
  }
  private checkPlacementShift(feature: MotionFeatures): boolean {
    if (!this.baselineOrientation || !feature.orientation || !['IDLE', 'ENDPOINT'].includes(this.state)) return false;
    if (quaternionAngleDegrees(this.baselineOrientation, feature.orientation) <= this.profile.placementShiftDegrees) return false;
    this.placementShifted = true; this.state = 'RECALIBRATION_REQUIRED'; return true;
  }
  private firstPhaseName() { return this.profile.phaseOrder === 'eccentric-first' ? 'eccentric' as const : 'concentric' as const; }
  private secondPhaseName() { return this.profile.phaseOrder === 'eccentric-first' ? 'concentric' as const : 'eccentric' as const; }
  private currentPhase() { if (this.state === 'FIRST_PHASE') return this.firstPhaseName(); if (this.state === 'SECOND_PHASE') return this.secondPhaseName(); if (this.state === 'TURNAROUND') return 'turnaround'; if (this.state === 'ENDPOINT') return 'lockout'; return 'idle'; }
}
