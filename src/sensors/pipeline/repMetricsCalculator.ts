import { ExerciseSensorProfile, PhaseWindow, RepCandidate } from '../types/segmentation.types';
import { RepMetrics } from '../types/metrics.types';
import { calculateTempo } from './tempoCalculator';
import { estimateRotationRom, estimateTranslationRom } from './romEstimator';
import { estimateRepVelocity, meanAbsoluteVelocityInWindow, peakAbsoluteVelocityInWindow } from './velocityEstimator';

const phase = (candidate: RepCandidate, name: 'eccentric' | 'concentric'): PhaseWindow | undefined =>
  [candidate.firstPhase, candidate.secondPhase].find((value) => value?.phase === name);

export function calculateRepMetrics(
  candidate: RepCandidate,
  index: number,
  profile: ExerciseSensorProfile,
  pipelineVersion: string,
  calibrationQuality: number,
  placementConfidence = 1,
): RepMetrics {
  const tempo = calculateTempo(candidate);
  const velocity = profile.movementModel === 'translation' ? estimateRepVelocity(candidate.samples, candidate.preStartSamples) : null;
  const velocityValid = candidate.accepted && velocity?.valid === true;
  const eccentric = phase(candidate, 'eccentric');
  const concentric = phase(candidate, 'concentric');
  const sampling = candidate.discontinuities > 0 ? 0 : Math.max(0, 1 - candidate.samples.filter((sample) => sample.interpolated).length / Math.max(1, candidate.samples.length));
  const kinematicConfidence = Math.min(candidate.confidence, sampling, calibrationQuality, placementConfidence);
  const rom = !candidate.accepted ? null : profile.movementModel === 'translation'
    ? velocity && estimateTranslationRom(candidate.samples, velocity)
    : kinematicConfidence >= 0.6 ? estimateRotationRom(candidate.samples, kinematicConfidence) : null;
  const endpoints = velocity?.diagnostics.endpointConfidence ?? candidate.confidenceBreakdown.endpointStability;
  return {
    schemaVersion: 1,
    pipelineVersion,
    profileVersion: profile.version,
    repId: candidate.id,
    index,
    startedAtMs: candidate.startedAtMs,
    completedAtMs: candidate.completedAtMs ?? candidate.samples.at(-1)?.timestampMs ?? candidate.startedAtMs,
    ...tempo,
    meanConcentricVelocityMps: velocityValid && concentric ? meanAbsoluteVelocityInWindow(velocity, concentric.startedAtMs, concentric.endedAtMs) : null,
    peakConcentricVelocityMps: velocityValid && concentric ? peakAbsoluteVelocityInWindow(velocity, concentric.startedAtMs, concentric.endedAtMs) : null,
    meanEccentricVelocityMps: velocityValid && eccentric ? meanAbsoluteVelocityInWindow(velocity, eccentric.startedAtMs, eccentric.endedAtMs) : null,
    velocityDiagnostics: velocity?.diagnostics ?? null,
    rom,
    peakAccelerationMps2: profile.movementModel === 'translation' && candidate.samples.length
      ? Math.max(...candidate.samples.map((sample) => Math.abs(sample.primaryAccelerationForMetrics))) : null,
    offAxisRatio: candidate.offAxisRatio,
    accepted: candidate.accepted,
    confidence: Math.min(candidate.confidence, sampling, calibrationQuality, placementConfidence, endpoints, rom?.confidence ?? velocity?.confidence ?? 1),
    confidenceBreakdown: {
      segmentation: candidate.confidence,
      sampling,
      calibration: calibrationQuality,
      placement: placementConfidence,
      endpoints,
      velocity: velocity?.confidence,
      rom: rom?.confidence,
    },
    rejectionReasons: candidate.rejectionReasons,
  };
}
