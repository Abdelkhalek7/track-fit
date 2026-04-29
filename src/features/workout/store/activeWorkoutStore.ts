import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  WorkoutSession,
  SetRecord,
  LoggedExercise,
} from "../types/logging.types";

interface ActiveWorkoutState {
  activeSession: WorkoutSession | null;
  startWorkout: (session: WorkoutSession) => void;
  updateSet: (
    exerciseId: string,
    setId: string,
    updates: Partial<SetRecord>,
  ) => void;
  addSet: (exerciseId: string, set: SetRecord) => void;
  removeSet: (exerciseId: string, setId: string) => void;
  finishWorkout: (endTime: string, durationSeconds: number) => void;
  discardWorkout: () => void;
}

export const useActiveWorkoutStore = create<ActiveWorkoutState>()(
  persist(
    (set) => ({
      activeSession: null,
      startWorkout: (session) => set({ activeSession: session }),
      updateSet: (exerciseId, setId, updates) =>
        set((state) => {
          if (!state.activeSession) return state;
          const exercises = state.activeSession.exercises.map(
            (ex: LoggedExercise) => {
              if (ex.id !== exerciseId) return ex;
              return {
                ...ex,
                sets: ex.sets.map((s) =>
                  s.id === setId ? { ...s, ...updates } : s,
                ),
              };
            },
          );
          return { activeSession: { ...state.activeSession, exercises } };
        }),
      addSet: (exerciseId, newSet) =>
        set((state) => {
          if (!state.activeSession) return state;
          const exercises = state.activeSession.exercises.map(
            (ex: LoggedExercise) => {
              if (ex.id !== exerciseId) return ex;
              return { ...ex, sets: [...ex.sets, newSet] };
            },
          );
          return { activeSession: { ...state.activeSession, exercises } };
        }),
      removeSet: (exerciseId, setId) =>
        set((state) => {
          if (!state.activeSession) return state;
          const exercises = state.activeSession.exercises.map(
            (ex: LoggedExercise) => {
              if (ex.id !== exerciseId) return ex;
              return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
            },
          );
          return { activeSession: { ...state.activeSession, exercises } };
        }),
      finishWorkout: (endTime, durationSeconds) =>
        set((state) => {
          if (!state.activeSession) return state;
          return {
            activeSession: {
              ...state.activeSession,
              endTime,
              durationSeconds,
              isCompleted: true,
            },
          };
        }),
      discardWorkout: () => set({ activeSession: null }),
    }),
    {
      name: "active-workout-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
