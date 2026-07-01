import { requestWithAuth } from './api.client';
import { WorkoutSession } from '../types/logging.types';

export const workoutsService = {
  /**
   * Save or update a workout session to the server
   */
  async saveWorkoutSession(session: WorkoutSession, token: string): Promise<any> {
    return requestWithAuth<any>('/workouts', {
      method: 'POST',
      body: JSON.stringify({ session }),
    });
  },

  /**
   * Fetch all workout sessions for the authenticated user
   */
  async getWorkoutHistory(token: string): Promise<WorkoutSession[]> {
    return requestWithAuth<WorkoutSession[]>('/workouts', {
      method: 'GET',
    });
  },

  /**
   * Delete a workout session by its ID
   */
  async deleteWorkoutSession(sessionId: string, token: string): Promise<any> {
    return requestWithAuth<any>(`/workouts/${sessionId}`, {
      method: 'DELETE',
    });
  },

  /**
   * Save or update daily active workout logs to the server
   */
  async saveDailyLogs(logs: any, token: string): Promise<any> {
    return requestWithAuth<any>('/workouts/daily', {
      method: 'POST',
      body: JSON.stringify({ logs }),
    });
  },

  /**
   * Fetch daily active workout logs from the server
   */
  async getDailyLogs(token: string): Promise<any> {
    return requestWithAuth<any>('/workouts/daily', {
      method: 'GET',
    });
  },
};
