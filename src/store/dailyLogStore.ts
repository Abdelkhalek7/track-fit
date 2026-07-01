import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyWorkoutLog, DailySetRecord, DailyLoggedExercise } from '../types/dailyLog.types';
import { WorkoutGroup } from '../features/onboarding/split/types/splitOnboarding.types';
import { store } from './index';
import { workoutsService } from '../services/workouts.service';

const STORAGE_KEY = '@gymawya/daily_logs';
const DEFAULT_SETS = 3;

const makeId = () => Math.random().toString(36).substring(2, 9);

const makeSets = (count: number): DailySetRecord[] =>
  Array.from({ length: count }, (_, i) => ({
    id: makeId(),
    setNumber: i + 1,
    weight: null,
    reps: null,
    isCompleted: false,
  }));

interface DailyLogStore {
  logs: Record<string, DailyWorkoutLog>; // keyed by "YYYY-MM-DD"
  isLoaded: boolean;

  /** Load all logs from AsyncStorage/Backend. Call once on app start or when screen focuses. */
  loadLogs: () => Promise<void>;

  /** Create a fresh log for `date` from a workout group. Persists immediately. */
  createLog: (date: string, group: WorkoutGroup) => Promise<void>;

  /** Update a single set. Persists immediately. */
  updateSet: (
    date: string,
    exerciseId: string,
    setId: string,
    weight: number | null,
    reps: number | null,
    isCompleted: boolean,
  ) => Promise<void>;

  /** Add an empty set to an exercise. Persists immediately. */
  addSet: (date: string, exerciseId: string) => Promise<void>;

  /** Remove a set from an exercise. Persists immediately. */
  removeSet: (date: string, exerciseId: string, setId: string) => Promise<void>;
}

export const useDailyLogStore = create<DailyLogStore>((set, get) => ({
  logs: {},
  isLoaded: false,

  loadLogs: async () => {
    let loadedFromServer = false;
    const token = store.getState().auth.token;

    // 1. Read local logs baseline first
    let localLogs: Record<string, DailyWorkoutLog> = {};
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        localLogs = JSON.parse(raw);
      }
    } catch (e) {
      console.error('[DailyLogStore] loadLogs local read error', e);
    }

    if (token) {
      try {
        const serverLogs = await workoutsService.getDailyLogs(token);
        if (serverLogs) {
          const merged = { ...localLogs };
          let hasNewerLocalData = false;

          for (const key of Object.keys(serverLogs)) {
            const serverLog = serverLogs[key];
            const localLog = merged[key];

            if (!localLog) {
              merged[key] = serverLog;
            } else {
              // Compare updatedAt timestamps to keep the latest logs
              const serverTime = new Date(serverLog.updatedAt || 0).getTime();
              const localTime = new Date(localLog.updatedAt || 0).getTime();

              if (serverTime >= localTime) {
                merged[key] = serverLog;
              } else {
                hasNewerLocalData = true;
              }
            }
          }

          // Check if local logs have dates/keys that are completely absent on the server
          const serverKeys = Object.keys(serverLogs);
          if (Object.keys(localLogs).some(k => !serverKeys.includes(k))) {
            hasNewerLocalData = true;
          }

          set({ logs: merged, isLoaded: true });
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));

          // Sync merged changes back to the server if local had newer/additional data
          if (hasNewerLocalData) {
            workoutsService.saveDailyLogs(merged, token).catch(e =>
              console.warn('[DailyLogStore] loadLogs sync newer local logs to server failed:', e)
            );
          }

          loadedFromServer = true;
        }
      } catch (err) {
        console.warn('[DailyLogStore] loadLogs failed to fetch from server, falling back to local storage:', err);
      }
    }

    if (!loadedFromServer) {
      set({ logs: localLogs, isLoaded: true });
    }
  },

  createLog: async (date, group) => {
    const exercises: DailyLoggedExercise[] = group.exercises.map((ex) => ({
      id: makeId(),
      exerciseId: ex.id,
      name: ex.name,
      sets: makeSets(DEFAULT_SETS),
    }));

    const log: DailyWorkoutLog = {
      date,
      groupId: group.id,
      groupLabel: group.label,
      exercises,
      updatedAt: new Date().toISOString(),
    };

    const updated = { ...get().logs, [date]: log };
    set({ logs: updated });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      const token = store.getState().auth.token;
      if (token) {
        workoutsService.saveDailyLogs(updated, token).catch(e => console.warn('[DailyLogStore] Sync error on createLog:', e));
      }
    } catch (e) {
      console.error('[DailyLogStore] createLog persist error', e);
    }
  },

  updateSet: async (date, exerciseId, setId, weight, reps, isCompleted) => {
    const log = get().logs[date];
    if (!log) return;
    const updatedLog: DailyWorkoutLog = {
      ...log,
      exercises: log.exercises.map((ex) =>
        ex.id !== exerciseId
          ? ex
          : {
              ...ex,
              sets: ex.sets.map((s) =>
                s.id !== setId ? s : { ...s, weight, reps, isCompleted },
              ),
            },
      ),
      updatedAt: new Date().toISOString(),
    };
    const updated = { ...get().logs, [date]: updatedLog };
    set({ logs: updated });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      const token = store.getState().auth.token;
      if (token) {
        workoutsService.saveDailyLogs(updated, token).catch(e => console.warn('[DailyLogStore] Sync error on updateSet:', e));
      }
    } catch (e) {
      console.error('[DailyLogStore] updateSet persist error', e);
    }
  },

  addSet: async (date, exerciseId) => {
    const log = get().logs[date];
    if (!log) return;
    const updatedLog: DailyWorkoutLog = {
      ...log,
      exercises: log.exercises.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const nextNum = ex.sets.length + 1;
        return {
          ...ex,
          sets: [
            ...ex.sets,
            { id: makeId(), setNumber: nextNum, weight: null, reps: null, isCompleted: false },
          ],
        };
      }),
      updatedAt: new Date().toISOString(),
    };
    const updated = { ...get().logs, [date]: updatedLog };
    set({ logs: updated });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      const token = store.getState().auth.token;
      if (token) {
        workoutsService.saveDailyLogs(updated, token).catch(e => console.warn('[DailyLogStore] Sync error on addSet:', e));
      }
    } catch (e) {
      console.error('[DailyLogStore] addSet persist error', e);
    }
  },

  removeSet: async (date, exerciseId, setId) => {
    const log = get().logs[date];
    if (!log) return;
    const updatedLog: DailyWorkoutLog = {
      ...log,
      exercises: log.exercises.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const remaining = ex.sets
          .filter((s) => s.id !== setId)
          .map((s, i) => ({ ...s, setNumber: i + 1 }));
        return { ...ex, sets: remaining };
      }),
      updatedAt: new Date().toISOString(),
    };
    const updated = { ...get().logs, [date]: updatedLog };
    set({ logs: updated });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      const token = store.getState().auth.token;
      if (token) {
        workoutsService.saveDailyLogs(updated, token).catch(e => console.warn('[DailyLogStore] Sync error on removeSet:', e));
      }
    } catch (e) {
      console.error('[DailyLogStore] removeSet persist error', e);
    }
  },
}));
