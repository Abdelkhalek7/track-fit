import { Middleware } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootState } from '../index';

export const ACTIVE_SESSION_KEY = 'gymawya_active_session';
export const HISTORY_KEY = 'gymawya_workout_history';

export const workoutPersistenceMiddleware: Middleware<{}, RootState> = (store) => (next) => (action) => {
  const result = next(action);
  // @ts-ignore
  if (action?.type?.startsWith('activeWorkout/') && action.type !== 'activeWorkout/initState') {
    const state = store.getState().activeWorkout;
    if (state.currentSession) {
      AsyncStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(state.currentSession)).catch(err => console.log('Error saving active session', err));
    } else {
      AsyncStorage.removeItem(ACTIVE_SESSION_KEY).catch(() => {});
    }

    AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(state.workoutHistory)).catch(err => console.log('Error saving history', err));
  }
  
  return result;
};
