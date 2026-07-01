import { LoginPayload, SignupPayload, User } from '../types/auth.types';
import { API_URL } from '../config';

export const DEMO_CREDENTIALS = {
  email: 'demo@fitsense.app',
  password: 'demo1234',
} as const;

const createLocalSession = (name: string, email: string) => ({
  user: {
    id: `local-${email.toLowerCase()}`,
    name,
    email: email.toLowerCase(),
    createdAt: new Date().toISOString(),
  },
  token: `local-dev-${Date.now()}`,
  refreshToken: `local-dev-refresh-${Date.now()}`,
});

const isNetworkError = (error: unknown) =>
  error instanceof TypeError ||
  (error instanceof Error && /failed to fetch|network request failed/i.test(error.message));

export const authService = {
  async login(payload: LoginPayload): Promise<{ user: User; token: string; refreshToken: string }> {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Login failed.');
      }

      return {
        user: {
          id: data.user.id || data.user._id,
          name: data.user.name,
          email: data.user.email,
          createdAt: data.user.createdAt || new Date().toISOString(),
        },
        token: data.token,
        refreshToken: data.refreshToken,
      };
    } catch (err: any) {
      console.error('Login error:', err);

      if (__DEV__ && isNetworkError(err)) {
        if (
          payload.email.toLowerCase() === DEMO_CREDENTIALS.email &&
          payload.password === DEMO_CREDENTIALS.password
        ) {
          return createLocalSession('Demo Athlete', DEMO_CREDENTIALS.email);
        }

        throw new Error(
          `Backend unavailable. Use ${DEMO_CREDENTIALS.email} / ${DEMO_CREDENTIALS.password} for local development.`,
        );
      }

      throw err;
    }
  },

  async signup(payload: SignupPayload): Promise<{ user: User; token: string; refreshToken: string }> {
    try {
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: payload.email,
          password: payload.password,
          name: payload.name,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Signup failed.');
      }

      return {
        user: {
          id: data.user.id || data.user._id,
          name: data.user.name,
          email: data.user.email,
          createdAt: data.user.createdAt || new Date().toISOString(),
        },
        token: data.token,
        refreshToken: data.refreshToken,
      };
    } catch (err: any) {
      console.error('Signup error:', err);

      if (__DEV__ && isNetworkError(err)) {
        return createLocalSession(payload.name, payload.email);
      }

      throw err;
    }
  },
};

