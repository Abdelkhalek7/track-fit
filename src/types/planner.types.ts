// ─── Planner Types ───────────────────────────────────────────────
// Calendar-based planner combining workout logs + nutrition per day

export interface PlannedSet {
  id: string;
  reps: number;
  weightKg: number;
  rpe?: number; // Rate of perceived exertion (1-10)
  completed: boolean;
}

export interface PlannedExercise {
  id: string;
  exerciseName: string;
  muscleGroup: string;
  sets: PlannedSet[];
  notes?: string;
  // Progressive overload tracking
  previousBest?: {
    weightKg: number;
    reps: number;
    date: string;
  };
}

export interface WorkoutSession {
  id: string;
  name: string; // e.g., "Push Day", "Leg Day"
  exercises: PlannedExercise[];
  startTime?: string;
  endTime?: string;
  totalVolume: number; // kg * reps across all exercises
  completed: boolean;
}

export interface DayNutritionSummary {
  totalCalories: number;
  goalCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface DayPlan {
  date: string; // YYYY-MM-DD
  workout: WorkoutSession | null;
  nutrition: DayNutritionSummary | null;
  restDay: boolean;
}

export type CalendarDotType = 'workout' | 'nutrition' | 'both' | 'rest';

export interface CalendarDayInfo {
  date: string;
  dotType: CalendarDotType;
  hasWorkout: boolean;
  hasNutrition: boolean;
}

// ─── Saved Templates ─────────────────────────────────────────────

export interface TemplateExercise {
  exerciseName: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: number;
  suggestedWeightKg: number;
}

export interface SavedTemplate {
  id: string;
  name: string;
  description: string;
  icon: string; // MaterialCommunityIcons name
  color: string; // accent color for the template card
  muscleGroups: string[]; // summary tags
  exercises: TemplateExercise[];
  estimatedDurationMin: number;
  lastUsed?: string; // ISO date
}
