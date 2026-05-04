import { Middleware } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootState } from '../index';

export const AUTH_SESSION_KEY = 'gymawya_auth_session';

export const authPersistenceMiddleware: Middleware<{}, RootState> = (store) => (next) => (action: any) => {
  const result = next(action);
  
  if (action?.type === 'auth/setCredentials') {
    const state = store.getState().auth;
    const authData = {
      token: state.token,
      refreshToken: state.refreshToken,
      user: state.user,
    };
    AsyncStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(authData)).catch(err => 
      console.log('Error saving auth session', err)
    );
  } else if (action?.type === 'auth/logout') {
    AsyncStorage.removeItem(AUTH_SESSION_KEY).catch(err => 
      console.log('Error removing auth session', err)
    );
  }
  
  return result;
};
