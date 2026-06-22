import { coefficientOfVariation } from './consistencyMetrics';
import { progressionInvalidationReasons } from './progressionEligibility';
import { calculateRepMetrics } from './repMetricsCalculator';
import { calculateVelocityLoss } from './velocityLoss';
import { ExerciseSensorProfile, RepCandidate } from '../types/segmentation.types';
import { SensorSetMetrics, SetMetricContext } from '../types/metrics.types';

const mean = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

export function calculateSetMetrics(
  candidates: RepCandidate[],
  profile: ExerciseSensorProfile,
  context: SetMetricContext,
  calibrationQuality: number,
): SensorSetMetrics {
  const reps = candidates.map((candidate, index) => calculateRepMetrics(candidate, index + 1, profile, context.pipelineVersion, calibrationQuality, context.placementShifted ? 0 : 1));
  const accepted = reps.filter((rep) => rep.accepted);
  const velocities = accepted.map((rep) => rep.meanConcentricVelocityMps).filter((value): value is number => value !== null);
  const roms = accepted.map((rep) => rep.rom?.value).filter((value): value is number => value !== undefined);
  const tempos = accepted.map((rep) => rep.concentricDurationMs).filter((value): value is number => value !== null);
  const confidence = mean(accepted.map((rep) => rep.confidence)) ?? 0;
  const invalidationReasons = progressionInvalidationReasons(reps, confidence, context);
  const finalAcceptedRep = accepted.at(-1);
  const velocityLossBlocked = Boolean(context.loadChanged || context.placementShifted || context.interrupted
    || candidates.some((candidate) => candidate.discontinuities > 0)
    || (finalAcceptedRep && finalAcceptedRep.meanConcentricVelocityMps === null));
  const acceptedCount = accepted.length;
  return {
    schemaVersion: 1,
    pipelineVersion: context.pipelineVersion,
    source: context.source,
    exerciseId: profile.exerciseId,
    equipment: profile.equipment,
    exerciseProfileVersion: profile.version,
    placementProfileId: context.placementProfileId,
    detectedCandidates: candidates.length,
    acceptedReps: acceptedCount,
    rejectedCandidates: candidates.length - acceptedCount,
    manualRepOverride: context.manualRepOverride,
    reps,
    meanConcentricVelocityMps: mean(velocities),
    fastestRepVelocityMps: velocities.length ? Math.max(...velocities) : null,
    slowestRepVelocityMps: velocities.length ? Math.min(...velocities) : null,
    velocityLossPercent: velocityLossBlocked ? null : calculateVelocityLoss(velocities),
    meanRom: mean(roms),
    romConsistency: coefficientOfVariation(roms),
    tempoConsistency: coefficientOfVariation(tempos),
    consistencyRepCount: acceptedCount >= 3 ? acceptedCount : 0,
    enteredWeightKg: context.enteredWeightKg,
    effectiveVolumeKg: context.enteredWeightKg === null ? null : context.enteredWeightKg * acceptedCount,
    confirmedVolumeKg: context.enteredWeightKg === null ? null : context.enteredWeightKg * (context.manualRepOverride ?? acceptedCount),
    confidence,
    validForProgression: invalidationReasons.length === 0,
    invalidationReasons,
  };
}
