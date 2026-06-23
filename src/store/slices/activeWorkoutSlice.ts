import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  WorkoutSession,
  SetRecord,
} from "../../types/logging.types";

export interface ActiveWorkoutState {
  currentSession: WorkoutSession | null;
  workoutHistory: WorkoutSession[];
}

const initialState: ActiveWorkoutState = {
  currentSession: null,
  workoutHistory: [], // To store completed workouts, usually fetched from API/DB
};

const activeWorkoutSlice = createSlice({
  name: "activeWorkout",
  initialState,
  reducers: {
    initState(
      state,
      action: PayloadAction<{
        session: WorkoutSession | null;
        history: WorkoutSession[];
      }>,
    ) {
      state.currentSession = action.payload.session;
      state.workoutHistory = action.payload.history;
    },
    startWorkout(state, action: PayloadAction<WorkoutSession>) {
      state.currentSession = action.payload;
    },
    finishWorkout(state) {
      if (state.currentSession) {
        state.currentSession.isCompleted = true;
        state.currentSession.endTime = new Date().toISOString();
        state.workoutHistory.push(state.currentSession);
        state.currentSession = null;
      }
    },
    cancelWorkout(state) {
      state.currentSession = null;
    },
    updateSet(
      state,
      action: PayloadAction<{
        exerciseId: string;
        setId: string;
        weight: number | null;
        reps: number | null;
        isCompleted: boolean;
      }>,
    ) {
      if (state.currentSession) {
        const exercise = state.currentSession.exercises.find(
          (e) => e.id === action.payload.exerciseId,
        );
        if (exercise) {
          const set = exercise.sets.find((s) => s.id === action.payload.setId);
          if (set) {
            set.weight = action.payload.weight;
            set.reps = action.payload.reps;
            set.isCompleted = action.payload.isCompleted;
          }
        }
      }
    },
    saveSensorSetResult(
      state,
      action: PayloadAction<{ exerciseId: string; setId: string; confirmedReps: number; metrics: import('../../sensors/types/metrics.types').SensorSetMetrics }>,
    ) {
      const exercise = state.currentSession?.exercises.find((item) => item.id === action.payload.exerciseId);
      const set = exercise?.sets.find((item) => item.id === action.payload.setId);
      if (!set) return;
      const detected = action.payload.metrics.acceptedReps;
      set.reps = action.payload.confirmedReps;
      set.isCompleted = true;
      set.sensorDetectedReps = detected;
      set.sensorMetrics = action.payload.metrics;
      set.repSource = detected === action.payload.confirmedReps ? 'sensor' : 'sensor-corrected';
      set.manualRepOverride = detected === action.payload.confirmedReps ? undefined : action.payload.confirmedReps;
    },
    useManualSetFallback(state, action: PayloadAction<{ exerciseId: string; setId: string }>) {
      const exercise = state.currentSession?.exercises.find((item) => item.id === action.payload.exerciseId);
      const set = exercise?.sets.find((item) => item.id === action.payload.setId);
      if (!set) return;
      set.repSource = 'manual';
      set.sensorDetectedReps = undefined;
      set.manualRepOverride = undefined;
      set.sensorMetrics = undefined;
    },
    addSet(state, action: PayloadAction<{ exerciseId: string }>) {
      if (state.currentSession) {
        const exercise = state.currentSession.exercises.find(
          (e) => e.id === action.payload.exerciseId,
        );
        if (exercise) {
          const newSetNumber =
            exercise.sets.length > 0
              ? Math.max(...exercise.sets.map((s) => s.setNumber)) + 1
              : 1;
          const newSet: SetRecord = {
            id: Math.random().toString(36).substring(7),
            setNumber: newSetNumber,
            weight: null,
            reps: null,
            isCompleted: false,
          };
          exercise.sets.push(newSet);
        }
      }
    },
    removeSet(
      state,
      action: PayloadAction<{ exerciseId: string; setId: string }>,
    ) {
      if (state.currentSession) {
        const exercise = state.currentSession.exercises.find(
          (e) => e.id === action.payload.exerciseId,
        );
        if (exercise) {
          exercise.sets = exercise.sets.filter(
            (s) => s.id !== action.payload.setId,
          );
          // Re-normalize set numbers
          exercise.sets.forEach((s, index) => {
            s.setNumber = index + 1;
          });
        }
      }
    },
    swapExercise(
      state,
      action: PayloadAction<{ oldExerciseId: string; newExerciseName: string }>,
    ) {
      if (state.currentSession) {
        const exercise = state.currentSession.exercises.find(
          (e) => e.id === action.payload.oldExerciseId,
        );
        if (exercise) {
          exercise.name = action.payload.newExerciseName;
          exercise.exerciseId = action.payload.newExerciseName; // Quick hack
          // Reset sets to clean slate, or keep previous sets if desired, but typical is reset
          exercise.sets = [
            {
              id: Math.random().toString(36).substring(7),
              setNumber: 1,
              weight: null,
              reps: null,
              isCompleted: false,
            },
          ];
        }
      }
    },
    removeExercise(state, action: PayloadAction<{ exerciseId: string }>) {
      if (state.currentSession) {
        state.currentSession.exercises = state.currentSession.exercises.filter(
          (e) => e.id !== action.payload.exerciseId,
        );
      }
    },
    setHistory(state, action: PayloadAction<WorkoutSession[]>) {
      state.workoutHistory = action.payload;
    },
    deleteWorkoutFromHistory(state, action: PayloadAction<string>) {
      state.workoutHistory = state.workoutHistory.filter(
        (w) => w.id !== action.payload,
      );
    },
  },
});

export const {
  initState,
  startWorkout,
  finishWorkout,
  cancelWorkout,
  updateSet,
  addSet,
  removeSet,
  swapExercise,
  removeExercise,
<<<<<<< HEAD
  setHistory,
  deleteWorkoutFromHistory,
=======
  saveSensorSetResult,
  useManualSetFallback,
>>>>>>> ce4891e5ba71d1bece96db5077599cdef63ebdd1
} = activeWorkoutSlice.actions;
export default activeWorkoutSlice.reducer;
