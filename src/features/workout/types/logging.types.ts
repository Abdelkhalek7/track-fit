// Assuming Exercise types from earlier milestones
export interface Exercise {
  id: string;
  name: string;
  targetMuscles: string[];
}

export interface SetRecord {
  id: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  isCompleted: boolean;
}

export interface LoggedExercise {
  id: string;
  exercise: Exercise;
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
