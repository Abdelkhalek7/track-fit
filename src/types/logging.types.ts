export interface SetRecord {
  id: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  isCompleted: boolean;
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
