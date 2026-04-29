export type EquipmentType =
  | 'barbell' | 'dumbbell' | 'machine' | 'cable'
  | 'bodyweight' | 'kettlebell' | 'resistance_band' | 'other';

export type MuscleGroup =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps'
  | 'legs' | 'glutes' | 'core' | 'cardio' | 'full_body';

export interface Exercise {
  id: string;                    // UUID or slug
  name: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles?: MuscleGroup[];
  equipment: EquipmentType;
  isCustom: boolean;
  createdAt?: string;            // ISO string; only for custom exercises
}

export interface WorkoutDay {
  id: string;                    // e.g., "push_a", "upper_1", or user-defined UUID
  label: string;                 // e.g., "Push A", "Chest Day"
  exercises: Exercise[];
  order: number;                 // position within the split cycle
}

export interface WorkoutDayAssignment {
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;  // 0 = Sunday
  workoutDayId: string | null;             // null = Rest Day
}

export interface UserSplit {
  id: string;
  name: string;                            // "Push/Pull/Legs", "My Custom Split", etc.
  isCustom: boolean;
  presetId?: string;                       // references presetSplits.ts
  workoutDays: WorkoutDay[];
  weekSchedule: WorkoutDayAssignment[];    // 7 entries, one per day of week
  createdAt: string;
  updatedAt: string;
}

// Persisted to AsyncStorage under key: @fit_app/split_onboarding_draft
export interface SplitOnboardingDraft {
  version: number;               // for schema migration; start at 1
  currentStep: 0 | 1 | 2 | 3 | 4;
  isSkipped?: boolean;
  selectedSplitId: string | null;
  isCustomSplit: boolean;
  customSplitName: string;
  workoutDays: WorkoutDay[];
  weekSchedule: WorkoutDayAssignment[];
  lastSavedAt: string;           // ISO timestamp
}

// AsyncStorage key: @fit_app/user_split
export interface PersistedUserConfig {
  splitOnboardingComplete: boolean;
  activeSplitId: string | null;
  splits: UserSplit[];           // allows multiple splits in future
  customExercises: Exercise[];
}
