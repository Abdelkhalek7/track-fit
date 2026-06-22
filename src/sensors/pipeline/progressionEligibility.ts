import { ProgressionInvalidationReason, RepMetrics, SetMetricContext } from '../types/metrics.types';

export function progressionInvalidationReasons(reps: RepMetrics[], confidence: number, context: SetMetricContext): ProgressionInvalidationReason[] {
  const reasons: ProgressionInvalidationReason[] = [];
  const accepted = reps.filter((rep) => rep.accepted);
  if (confidence < (context.minimumSetConfidence ?? 0.7)
    || accepted.some((rep) => rep.confidenceBreakdown.sampling < 0.6 || rep.confidenceBreakdown.endpoints < 0.6)) reasons.push('low-set-confidence');
  if (!context.calibrationValid) reasons.push('invalid-calibration');
  if (context.placementShifted) reasons.push('placement-shift');
  if (reps.some((rep) => rep.rejectionReasons.includes('sampling-discontinuity'))) reasons.push('sampling-discontinuity');
  if (accepted.length < 3) reasons.push('insufficient-valid-reps');
  if (context.enteredWeightKg === null) reasons.push('missing-load');
  if (context.loadChanged) reasons.push('load-changed');
  if (context.profileChanged) reasons.push('exercise-profile-changed');
  if (context.warmupSet) reasons.push('warmup-set');
  if (context.manualReviewRequired || context.interrupted) reasons.push('manual-review-required');
  const roms = accepted.map((rep) => rep.rom).filter((rom) => rom !== null);
  if (accepted.length > 0 && (roms.length !== accepted.length || new Set(roms.map((rom) => `${rom.method}:${rom.unit}`)).size > 1)) reasons.push('rom-not-comparable');
  return [...new Set(reasons)];
}
