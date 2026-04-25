import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  DayPlan,
  PlannedExercise,
  PlannedSet,
  WorkoutSession,
  SavedTemplate,
} from "../../types/planner.types";

export interface PlannerState {
  selectedDate: string;
  dayPlans: Record<string, DayPlan>; // keyed by YYYY-MM-DD
  savedTemplates: SavedTemplate[];
  isTemplateModalVisible: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────
const today = new Date();
const fmt = (d: Date) => d.toISOString().split("T")[0];
const addDays = (base: Date, n: number) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
};
const uid = () => Math.random().toString(36).substring(2, 10);

const makeSet = (
  id: string,
  reps: number,
  w: number,
  done = true,
): PlannedSet => ({
  id,
  reps,
  weightKg: w,
  rpe: 7 + Math.floor(Math.random() * 3),
  completed: done,
});

// ─── Mock Saved Templates (3+) ──────────────────────────────────
const mockTemplates: SavedTemplate[] = [
  {
    id: "tpl-push",
    name: "Push Day",
    description:
      "Chest, shoulders & triceps. Compound-first for maximum pressing strength.",
    icon: "arm-flex",
    color: "#4d8eff",
    muscleGroups: ["Chest", "Shoulders", "Triceps"],
    estimatedDurationMin: 55,
    lastUsed: fmt(addDays(today, -3)),
    exercises: [
      {
        exerciseName: "Bench Press",
        muscleGroup: "Chest",
        targetSets: 4,
        targetReps: 8,
        suggestedWeightKg: 80,
      },
      {
        exerciseName: "Overhead Press",
        muscleGroup: "Shoulders",
        targetSets: 3,
        targetReps: 10,
        suggestedWeightKg: 50,
      },
      {
        exerciseName: "Incline Dumbbell Press",
        muscleGroup: "Chest",
        targetSets: 3,
        targetReps: 10,
        suggestedWeightKg: 30,
      },
      {
        exerciseName: "Lateral Raises",
        muscleGroup: "Shoulders",
        targetSets: 3,
        targetReps: 15,
        suggestedWeightKg: 12,
      },
      {
        exerciseName: "Tricep Pushdown",
        muscleGroup: "Triceps",
        targetSets: 3,
        targetReps: 12,
        suggestedWeightKg: 30,
      },
    ],
  },
  {
    id: "tpl-pull",
    name: "Pull Day",
    description:
      "Back & biceps. Heavy rows and pull-ups for a thick, powerful back.",
    icon: "rowing",
    color: "#4ae176",
    muscleGroups: ["Back", "Biceps", "Rear Delts"],
    estimatedDurationMin: 50,
    lastUsed: fmt(addDays(today, -1)),
    exercises: [
      {
        exerciseName: "Barbell Row",
        muscleGroup: "Back",
        targetSets: 4,
        targetReps: 8,
        suggestedWeightKg: 70,
      },
      {
        exerciseName: "Pull-Ups",
        muscleGroup: "Back",
        targetSets: 3,
        targetReps: 10,
        suggestedWeightKg: 0,
      },
      {
        exerciseName: "Seated Cable Row",
        muscleGroup: "Back",
        targetSets: 3,
        targetReps: 12,
        suggestedWeightKg: 55,
      },
      {
        exerciseName: "Face Pulls",
        muscleGroup: "Rear Delts",
        targetSets: 3,
        targetReps: 15,
        suggestedWeightKg: 20,
      },
      {
        exerciseName: "Barbell Curl",
        muscleGroup: "Biceps",
        targetSets: 3,
        targetReps: 10,
        suggestedWeightKg: 30,
      },
    ],
  },
  {
    id: "tpl-legs",
    name: "Leg Day",
    description:
      "Quads, hamstrings & calves. Squat-dominant with accessory isolation.",
    icon: "human-male",
    color: "#ffb3ad",
    muscleGroups: ["Quads", "Hamstrings", "Calves"],
    estimatedDurationMin: 65,
    exercises: [
      {
        exerciseName: "Barbell Squat",
        muscleGroup: "Quads",
        targetSets: 4,
        targetReps: 6,
        suggestedWeightKg: 100,
      },
      {
        exerciseName: "Romanian Deadlift",
        muscleGroup: "Hamstrings",
        targetSets: 3,
        targetReps: 10,
        suggestedWeightKg: 80,
      },
      {
        exerciseName: "Leg Press",
        muscleGroup: "Quads",
        targetSets: 3,
        targetReps: 12,
        suggestedWeightKg: 160,
      },
      {
        exerciseName: "Walking Lunges",
        muscleGroup: "Quads",
        targetSets: 3,
        targetReps: 12,
        suggestedWeightKg: 20,
      },
      {
        exerciseName: "Calf Raises",
        muscleGroup: "Calves",
        targetSets: 4,
        targetReps: 15,
        suggestedWeightKg: 60,
      },
    ],
  },
  {
    id: "tpl-upper",
    name: "Upper Body",
    description:
      "Full upper body session for busy days. Hit everything in one shot.",
    icon: "dumbbell",
    color: "#F59E0B",
    muscleGroups: ["Chest", "Back", "Shoulders", "Arms"],
    estimatedDurationMin: 60,
    exercises: [
      {
        exerciseName: "Bench Press",
        muscleGroup: "Chest",
        targetSets: 3,
        targetReps: 8,
        suggestedWeightKg: 75,
      },
      {
        exerciseName: "Barbell Row",
        muscleGroup: "Back",
        targetSets: 3,
        targetReps: 8,
        suggestedWeightKg: 65,
      },
      {
        exerciseName: "Overhead Press",
        muscleGroup: "Shoulders",
        targetSets: 3,
        targetReps: 10,
        suggestedWeightKg: 45,
      },
      {
        exerciseName: "Dumbbell Curl",
        muscleGroup: "Biceps",
        targetSets: 2,
        targetReps: 12,
        suggestedWeightKg: 14,
      },
      {
        exerciseName: "Tricep Dips",
        muscleGroup: "Triceps",
        targetSets: 2,
        targetReps: 12,
        suggestedWeightKg: 0,
      },
    ],
  },
];

// ─── Mock Day Plans ──────────────────────────────────────────────
const generateMockPlans = (): Record<string, DayPlan> => {
  const plans: Record<string, DayPlan> = {};

  // Day -3: Push Day
  const d3 = fmt(addDays(today, -3));
  plans[d3] = {
    date: d3,
    restDay: false,
    workout: {
      id: "w1",
      name: "Push Day",
      completed: true,
      totalVolume: 8400,
      exercises: [
        {
          id: "e1",
          exerciseName: "Bench Press",
          muscleGroup: "Chest",
          sets: [
            makeSet("s1", 10, 80),
            makeSet("s2", 8, 85),
            makeSet("s3", 6, 90),
            makeSet("s4", 6, 90),
          ],
          previousBest: {
            weightKg: 85,
            reps: 8,
            date: fmt(addDays(today, -10)),
          },
        },
        {
          id: "e2",
          exerciseName: "Overhead Press",
          muscleGroup: "Shoulders",
          sets: [
            makeSet("s5", 10, 50),
            makeSet("s6", 8, 55),
            makeSet("s7", 8, 55),
          ],
          previousBest: {
            weightKg: 52.5,
            reps: 8,
            date: fmt(addDays(today, -10)),
          },
        },
        {
          id: "e3",
          exerciseName: "Tricep Pushdown",
          muscleGroup: "Triceps",
          sets: [
            makeSet("s8", 12, 30),
            makeSet("s9", 12, 30),
            makeSet("s10", 10, 32.5),
          ],
        },
      ],
    },
    nutrition: {
      totalCalories: 2650,
      goalCalories: 2500,
      proteinG: 195,
      carbsG: 280,
      fatG: 75,
    },
  };

  // Day -2: Rest Day
  const d2 = fmt(addDays(today, -2));
  plans[d2] = {
    date: d2,
    restDay: true,
    workout: null,
    nutrition: {
      totalCalories: 2100,
      goalCalories: 2200,
      proteinG: 160,
      carbsG: 210,
      fatG: 65,
    },
  };

  // Day -1: Pull Day
  const d1 = fmt(addDays(today, -1));
  plans[d1] = {
    date: d1,
    restDay: false,
    workout: {
      id: "w2",
      name: "Pull Day",
      completed: true,
      totalVolume: 7600,
      exercises: [
        {
          id: "e4",
          exerciseName: "Barbell Row",
          muscleGroup: "Back",
          sets: [
            makeSet("s11", 8, 70),
            makeSet("s12", 8, 75),
            makeSet("s13", 6, 80),
          ],
          previousBest: {
            weightKg: 72.5,
            reps: 8,
            date: fmt(addDays(today, -8)),
          },
        },
        {
          id: "e5",
          exerciseName: "Pull-Ups",
          muscleGroup: "Back",
          sets: [
            makeSet("s14", 10, 0),
            makeSet("s15", 8, 0),
            makeSet("s16", 7, 5),
          ],
        },
        {
          id: "e6",
          exerciseName: "Barbell Curl",
          muscleGroup: "Biceps",
          sets: [
            makeSet("s17", 12, 30),
            makeSet("s18", 10, 32.5),
            makeSet("s19", 8, 35),
          ],
          previousBest: {
            weightKg: 30,
            reps: 12,
            date: fmt(addDays(today, -8)),
          },
        },
      ],
    },
    nutrition: {
      totalCalories: 2480,
      goalCalories: 2500,
      proteinG: 210,
      carbsG: 240,
      fatG: 68,
    },
  };

  // Today: Leg Day (in-progress)
  const t = fmt(today);
  plans[t] = {
    date: t,
    restDay: false,
    workout: {
      id: "w3",
      name: "Leg Day",
      completed: false,
      totalVolume: 0,
      exercises: [
        {
          id: "e7",
          exerciseName: "Barbell Squat",
          muscleGroup: "Quads",
          sets: [
            makeSet("s20", 8, 100, false),
            makeSet("s21", 6, 110, false),
            makeSet("s22", 6, 110, false),
            makeSet("s23", 4, 120, false),
          ],
          previousBest: {
            weightKg: 105,
            reps: 6,
            date: fmt(addDays(today, -7)),
          },
        },
        {
          id: "e8",
          exerciseName: "Romanian Deadlift",
          muscleGroup: "Hamstrings",
          sets: [
            makeSet("s24", 10, 80, false),
            makeSet("s25", 8, 85, false),
            makeSet("s26", 8, 85, false),
          ],
          previousBest: {
            weightKg: 80,
            reps: 10,
            date: fmt(addDays(today, -7)),
          },
        },
        {
          id: "e9",
          exerciseName: "Leg Press",
          muscleGroup: "Quads",
          sets: [
            makeSet("s27", 12, 160, false),
            makeSet("s28", 10, 180, false),
            makeSet("s29", 10, 180, false),
          ],
        },
        {
          id: "e10",
          exerciseName: "Calf Raises",
          muscleGroup: "Calves",
          sets: [
            makeSet("s30", 15, 60, false),
            makeSet("s31", 15, 60, false),
            makeSet("s32", 12, 70, false),
          ],
        },
      ],
    },
    nutrition: {
      totalCalories: 1850,
      goalCalories: 2700,
      proteinG: 140,
      carbsG: 200,
      fatG: 55,
    },
  };

  // Day +1: Rest
  const f1 = fmt(addDays(today, 1));
  plans[f1] = { date: f1, restDay: true, workout: null, nutrition: null };

  // Day +2: Push Day (planned)
  const f2 = fmt(addDays(today, 2));
  plans[f2] = {
    date: f2,
    restDay: false,
    workout: {
      id: "w4",
      name: "Push Day",
      completed: false,
      totalVolume: 0,
      exercises: [
        {
          id: "e11",
          exerciseName: "Incline Dumbbell Press",
          muscleGroup: "Chest",
          sets: [
            makeSet("s33", 10, 32.5, false),
            makeSet("s34", 8, 35, false),
            makeSet("s35", 8, 35, false),
          ],
        },
        {
          id: "e12",
          exerciseName: "Lateral Raises",
          muscleGroup: "Shoulders",
          sets: [
            makeSet("s36", 15, 12.5, false),
            makeSet("s37", 12, 15, false),
            makeSet("s38", 12, 15, false),
          ],
        },
      ],
    },
    nutrition: null,
  };

  return plans;
};

// ─── Slice ───────────────────────────────────────────────────────
const initialState: PlannerState = {
  selectedDate: fmt(today),
  dayPlans: generateMockPlans(),
  savedTemplates: mockTemplates,
  isTemplateModalVisible: false,
};

const plannerSlice = createSlice({
  name: "planner",
  initialState,
  reducers: {
    setSelectedDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload;
    },

    setTemplateModalVisible: (state, action: PayloadAction<boolean>) => {
      state.isTemplateModalVisible = action.payload;
    },

    toggleSetCompleted: (
      state,
      action: PayloadAction<{
        date: string;
        exerciseId: string;
        setId: string;
      }>,
    ) => {
      const plan = state.dayPlans[action.payload.date];
      if (!plan?.workout) return;
      const exercise = plan.workout.exercises.find(
        (e) => e.id === action.payload.exerciseId,
      );
      if (!exercise) return;
      const set = exercise.sets.find((s) => s.id === action.payload.setId);
      if (set) {
        set.completed = !set.completed;
        plan.workout.totalVolume = plan.workout.exercises.reduce(
          (total, ex) =>
            total +
            ex.sets
              .filter((s) => s.completed)
              .reduce((v, s) => v + s.weightKg * s.reps, 0),
          0,
        );
        plan.workout.completed = plan.workout.exercises.every((ex) =>
          ex.sets.every((s) => s.completed),
        );
      }
    },

    updateSetWeight: (
      state,
      action: PayloadAction<{
        date: string;
        exerciseId: string;
        setId: string;
        weightKg: number;
      }>,
    ) => {
      const plan = state.dayPlans[action.payload.date];
      if (!plan?.workout) return;
      const exercise = plan.workout.exercises.find(
        (e) => e.id === action.payload.exerciseId,
      );
      if (!exercise) return;
      const set = exercise.sets.find((s) => s.id === action.payload.setId);
      if (set) set.weightKg = action.payload.weightKg;
    },

    updateSetReps: (
      state,
      action: PayloadAction<{
        date: string;
        exerciseId: string;
        setId: string;
        reps: number;
      }>,
    ) => {
      const plan = state.dayPlans[action.payload.date];
      if (!plan?.workout) return;
      const exercise = plan.workout.exercises.find(
        (e) => e.id === action.payload.exerciseId,
      );
      if (!exercise) return;
      const set = exercise.sets.find((s) => s.id === action.payload.setId);
      if (set) set.reps = action.payload.reps;
    },

    addExerciseToDay: (
      state,
      action: PayloadAction<{ date: string; exercise: PlannedExercise }>,
    ) => {
      const { date, exercise } = action.payload;
      if (!state.dayPlans[date]) {
        state.dayPlans[date] = {
          date,
          restDay: false,
          workout: {
            id: `w-${uid()}`,
            name: "Custom Workout",
            exercises: [],
            totalVolume: 0,
            completed: false,
          },
          nutrition: null,
        };
      }
      if (!state.dayPlans[date].workout) {
        state.dayPlans[date].workout = {
          id: `w-${uid()}`,
          name: "Custom Workout",
          exercises: [],
          totalVolume: 0,
          completed: false,
        };
        state.dayPlans[date].restDay = false;
      }
      state.dayPlans[date].workout!.exercises.push(exercise);
    },

    addSetToExercise: (
      state,
      action: PayloadAction<{
        date: string;
        exerciseId: string;
        set: PlannedSet;
      }>,
    ) => {
      const plan = state.dayPlans[action.payload.date];
      if (!plan?.workout) return;
      const exercise = plan.workout.exercises.find(
        (e) => e.id === action.payload.exerciseId,
      );
      if (exercise) exercise.sets.push(action.payload.set);
    },

    // ── Apply a saved template to a specific day ──
    applyTemplateToDay: (
      state,
      action: PayloadAction<{ date: string; templateId: string }>,
    ) => {
      const { date, templateId } = action.payload;
      const template = state.savedTemplates.find((t) => t.id === templateId);
      if (!template) return;

      const exercises: PlannedExercise[] = template.exercises.map(
        (te, idx) => ({
          id: `${templateId}-e${idx}-${uid()}`,
          exerciseName: te.exerciseName,
          muscleGroup: te.muscleGroup,
          sets: Array.from({ length: te.targetSets }, (_, si) => ({
            id: `${templateId}-s${idx}-${si}-${uid()}`,
            reps: te.targetReps,
            weightKg: te.suggestedWeightKg,
            completed: false,
          })),
        }),
      );

      const workout: WorkoutSession = {
        id: `w-${uid()}`,
        name: template.name,
        exercises,
        totalVolume: 0,
        completed: false,
      };

      if (!state.dayPlans[date]) {
        state.dayPlans[date] = {
          date,
          restDay: false,
          workout,
          nutrition: null,
        };
      } else {
        state.dayPlans[date].workout = workout;
        state.dayPlans[date].restDay = false;
      }

      // Update lastUsed on the template
      const tpl = state.savedTemplates.find((t) => t.id === templateId);
      if (tpl) tpl.lastUsed = date;

      state.isTemplateModalVisible = false;
    },

    // ── Remove workout from a day ──
    removeWorkoutFromDay: (state, action: PayloadAction<string>) => {
      const plan = state.dayPlans[action.payload];
      if (plan) {
        plan.workout = null;
        if (!plan.nutrition) {
          delete state.dayPlans[action.payload];
        }
      }
    },

    // ── Save custom workout ──
    saveCustomWorkout: (
      state,
      action: PayloadAction<{ date: string; workout: WorkoutSession }>,
    ) => {
      const { date, workout } = action.payload;
      if (!state.dayPlans[date]) {
        state.dayPlans[date] = {
          date,
          restDay: false,
          workout,
          nutrition: null,
        };
      } else {
        state.dayPlans[date].workout = workout;
        state.dayPlans[date].restDay = false;
      }
    },
  },
});

export const {
  setSelectedDate,
  setTemplateModalVisible,
  toggleSetCompleted,
  updateSetWeight,
  updateSetReps,
  addExerciseToDay,
  addSetToExercise,
  applyTemplateToDay,
  removeWorkoutFromDay,
  saveCustomWorkout,
} = plannerSlice.actions;

export default plannerSlice.reducer;
