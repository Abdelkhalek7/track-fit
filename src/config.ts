import { Platform } from 'react-native';

const DEFAULT_LOCAL_URL = 'http://localhost:5000/api';

/**
 * Resolution for backend API URL.
 * Automatically handles:
 * 1. Overriding with dynamic env vars in production / vercel
 * 2. Standard 127.0.0.1 for Web and iOS simulators
 * 3. 10.0.2.2 for Android emulators (which maps to host's localhost)
 */
const getBaseUrl = (): string => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl) {
    return envUrl;
  }

  if (__DEV__ && Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }
  
  return DEFAULT_LOCAL_URL;
};

export const API_URL = getBaseUrl();
