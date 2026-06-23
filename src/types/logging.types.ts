import type { SensorSetMetrics } from '../sensors/types/metrics.types';

export interface SetRecord {
  id: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  isCompleted: boolean;
  setType?: 'warmup' | 'working' | 'drop' | 'failure';
  repSource?: 'manual' | 'sensor' | 'sensor-corrected';
  sensorDetectedReps?: number;
  manualRepOverride?: number;
  sensorMetrics?: SensorSetMetrics;
}

export interface LoggedExercise {
  id: string;
  exerciseId: string;
  name: string;
  sets: SetRecord[];
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  date: string;
  startTime: string;
  endTime: string | null;
  durationSeconds: number;
  workoutGroupId: string;
  groupLabel: string;
  exercises: LoggedExercise[];
  isCompleted: boolean;
}
