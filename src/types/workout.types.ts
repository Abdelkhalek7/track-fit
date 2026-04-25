export interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroups: string[];
  iconUrl?: string;
}

export interface Set {
  setNumber: number;
  reps: number;
  weightKg: number;
  timestamp: string;
  status: string;
}

export interface WorkoutSummary {
  totalReps: number;
  totalVolume: number;
  setsCompleted: number;
}

export interface MotionData {
  timestamp: number;
  accelerometerX: number;
  accelerometerY: number;
  accelerometerZ: number;
  amplitude: number;
  repDetected: boolean;
}
