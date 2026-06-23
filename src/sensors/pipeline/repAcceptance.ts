import { ExerciseSensorProfile, RepCandidate, RepConfidenceBreakdown, RepRejectionReason } from '../types/segmentation.types';

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export function assessRepCandidate(
  candidate: Omit<RepCandidate, 'accepted' | 'confidence' | 'confidenceBreakdown' | 'rejectionReasons'>,
  profile: ExerciseSensorProfile,
  calibrationQuality: number,
  endpointVelocity: number,
): Pick<RepCandidate, 'accepted' | 'confidence' | 'confidenceBreakdown' | 'rejectionReasons'> {
  const reasons: RepRejectionReason[] = [];
  const duration = (candidate.completedAtMs ?? candidate.samples.at(-1)?.timestampMs ?? candidate.startedAtMs) - candidate.startedAtMs;
  const firstDuration = candidate.firstPhase.endedAtMs - candidate.firstPhase.startedAtMs;
  const secondDuration = candidate.secondPhase ? candidate.secondPhase.endedAtMs - candidate.secondPhase.startedAtMs : 0;
  if (duration < profile.minRepDurationMs) reasons.push('too-short');
  if (duration > profile.maxRepDurationMs) reasons.push('too-long');
  if (firstDuration < profile.minPhaseDurationMs || secondDuration < profile.minPhaseDurationMs) reasons.push('phase-too-short');
  if (!candidate.turnaround) reasons.push('missing-turnaround');
  if (!candidate.secondPhase) reasons.push('missing-return-phase');
  if (candidate.amplitude < profile.minimumAmplitude) reasons.push('insufficient-amplitude');
  if ((candidate.baselineReturnError ?? Infinity) > profile.returnToBaselineTolerance) reasons.push('did-not-return-to-baseline', 'partial-range');
  if (candidate.offAxisRatio > profile.maximumOffAxisRatio) reasons.push('excessive-off-axis-motion');
  if (candidate.discontinuities > 0) reasons.push('sampling-discontinuity');

  const durationCenter = (profile.minRepDurationMs + profile.maxRepDurationMs) / 2;
  const durationScore = clamp01(1 - Math.abs(duration - durationCenter) / (profile.maxRepDurationMs - profile.minRepDurationMs));
  const breakdown: RepConfidenceBreakdown = {
    calibration: clamp01(calibrationQuality), continuity: candidate.discontinuities ? 0 : 1,
    phaseCompleteness: candidate.turnaround && candidate.secondPhase ? 1 : candidate.turnaround || candidate.secondPhase ? 0.5 : 0,
    duration: durationScore, amplitude: clamp01(candidate.amplitude / profile.minimumAmplitude),
    baselineReturn: clamp01(1 - (candidate.baselineReturnError ?? Infinity) / profile.returnToBaselineTolerance),
    offAxis: clamp01(1 - candidate.offAxisRatio / profile.maximumOffAxisRatio),
    endpointStability: clamp01(1 - Math.abs(endpointVelocity) / 0.15),
  };
  const values = Object.values(breakdown);
  const confidence = values.reduce((sum, value) => sum + value, 0) / values.length;
  if (confidence < profile.minimumConfidence) reasons.push('low-confidence');
  return { accepted: reasons.length === 0, confidence, confidenceBreakdown: breakdown, rejectionReasons: [...new Set(reasons)] };
}
