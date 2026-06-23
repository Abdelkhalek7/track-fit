import { RepCandidate } from '../types/segmentation.types';

export interface TempoMetrics {
  eccentricDurationMs: number | null;
  concentricDurationMs: number | null;
  pauseDurationMs: number | null;
  totalDurationMs: number;
}

export function calculateTempo(candidate: RepCandidate): TempoMetrics {
  const phases = [candidate.firstPhase, candidate.secondPhase].filter((phase) => phase !== undefined);
  const duration = (name: 'eccentric' | 'concentric') => {
    const phase = phases.find((value) => value.phase === name);
    return phase ? phase.endedAtMs - phase.startedAtMs : null;
  };
  return {
    eccentricDurationMs: duration('eccentric'),
    concentricDurationMs: duration('concentric'),
    pauseDurationMs: candidate.turnaround ? candidate.turnaround.endedAtMs - candidate.turnaround.startedAtMs : null,
    totalDurationMs: (candidate.completedAtMs ?? candidate.samples.at(-1)?.timestampMs ?? candidate.startedAtMs) - candidate.startedAtMs,
  };
}
