export interface VolumeDataPoint {
  label: string;
  volumeKg: number;
}

export interface ExerciseSession {
  date: string;
  weightKg: number;
  reps: number;
  sets: number;
}

export interface ExerciseProgression {
  exercise: string;
  exerciseId: string;
  sessions: ExerciseSession[];
  trend: 'improving' | 'plateau' | 'declining';
  percentChange: number;
}

export interface PersonalRecord {
  id: string;
  exercise: string;
  exerciseId: string;
  weightKg: number;
  reps: number;
  achievedAt: string;
  isNew?: boolean;
}

export interface WorkoutSession {
  id: string;
  date: string;
  exercises: string[];
  totalVolumeKg: number;
  durationMinutes: number;
  primaryExercise: string;
  typeIcon?: 'fitness-center' | 'directions-run';
}

export interface ActivityOverview {
  range: '4W' | '1M' | '3M' | '1Y';
  totalVolumeKg: number;
  volumeByDay: VolumeDataPoint[];
  exerciseProgressions: ExerciseProgression[];
  personalRecords: PersonalRecord[];
  recentSessions: WorkoutSession[];
  stats: {
    totalSessions: number;
    avgVolumeKg: number;
    currentStreak: number;
    longestStreak: number;
  };
}
