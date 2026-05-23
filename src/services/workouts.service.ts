import { API_URL } from '../config';
import { WorkoutSession } from '../types/logging.types';

export const workoutsService = {
  /**
   * Save or update a workout session to the server
   */
  async saveWorkoutSession(session: WorkoutSession, token: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/workouts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ session }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save workout session.');
      return data;
    } catch (err) {
      console.error('workoutsService.saveWorkoutSession error:', err);
      throw err;
    }
  },

  /**
   * Fetch all workout sessions for the authenticated user
   */
  async getWorkoutHistory(token: string): Promise<WorkoutSession[]> {
    try {
      const response = await fetch(`${API_URL}/workouts`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch workout history.');
      }
      return await response.json();
    } catch (err) {
      console.error('workoutsService.getWorkoutHistory error:', err);
      throw err;
    }
  },

  /**
   * Delete a workout session by its ID
   */
  async deleteWorkoutSession(sessionId: string, token: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/workouts/${sessionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to delete workout session.');
      return data;
    } catch (err) {
      console.error('workoutsService.deleteWorkoutSession error:', err);
      throw err;
    }
  },
};
