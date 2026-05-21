import { LoginPayload, SignupPayload, User } from '../types/auth.types';
import { API_URL } from '../config';

export const authService = {
  async login(payload: LoginPayload): Promise<{ user: User; token: string }> {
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
      };
    } catch (err: any) {
      console.error('Login error:', err);
      throw err;
    }
  },

  async signup(payload: SignupPayload): Promise<{ user: User; token: string }> {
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
      };
    } catch (err: any) {
      console.error('Signup error:', err);
      throw err;
    }
  },
};

