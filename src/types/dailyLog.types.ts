export interface DailySetRecord {
  id: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  isCompleted: boolean;
}

export interface DailyLoggedExercise {
  id: string;
  exerciseId: string;
  name: string;
  sets: DailySetRecord[];
}

export interface DailyWorkoutLog {
  date: string; // "YYYY-MM-DD"
  groupId: string;
  groupLabel: string;
  exercises: DailyLoggedExercise[];
  updatedAt: string; // ISO string
}
