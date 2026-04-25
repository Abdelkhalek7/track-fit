import { LoginPayload, SignupPayload, User } from '../types/auth.types';

// Dummy implementation for Milestone 1
export const authService = {
  async login(payload: LoginPayload): Promise<{ user: User; token: string }> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (payload.email && payload.password.length >= 8) {
          resolve({
            user: {
              id: '1',
              name: 'John Doe',
              email: payload.email,
              createdAt: new Date().toISOString(),
            },
            token: 'dummy-jwt-token-12345',
          });
        } else {
          reject(new Error('Invalid email or password'));
        }
      }, 1000);
    });
  },

  async signup(payload: SignupPayload): Promise<{ user: User; token: string }> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (payload.email && payload.password.length >= 8 && payload.name) {
          resolve({
            user: {
              id: '2',
              name: payload.name,
              email: payload.email,
              age: payload.age,
              weight: payload.weight,
              gender: payload.gender as any,
              createdAt: new Date().toISOString(),
            },
            token: 'dummy-jwt-token-67890',
          });
        } else {
          reject(new Error('Invalid details provided'));
        }
      }, 1000);
    });
  },
};
