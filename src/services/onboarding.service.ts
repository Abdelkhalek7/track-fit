import { API_URL } from '../config';

export const onboardingService = {
  async getOnboardingStatus(token: string): Promise<{ nutritionComplete: boolean; workoutComplete: boolean }> {
    try {
      const response = await fetch(`${API_URL}/onboarding/status`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to retrieve onboarding status.');
      return await response.json();
    } catch (err) {
      console.error('getOnboardingStatus error:', err);
      throw err;
    }
  },

  async saveNutritionConfig(token: string, config: { userProfile: any; dietPlan: any }): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/onboarding/nutrition`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save nutrition configuration.');
      return data;
    } catch (err) {
      console.error('saveNutritionConfig error:', err);
      throw err;
    }
  },

  async getNutritionConfig(token: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/onboarding/nutrition`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to retrieve nutrition configuration.');
      return await response.json();
    } catch (err) {
      console.error('getNutritionConfig error:', err);
      throw err;
    }
  },

  async saveWorkoutConfig(token: string, config: any): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/onboarding/workout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save workout configuration.');
      return data;
    } catch (err) {
      console.error('saveWorkoutConfig error:', err);
      throw err;
    }
  },

  async getWorkoutConfig(token: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/onboarding/workout`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to retrieve workout configuration.');
      return await response.json();
    } catch (err) {
      console.error('getWorkoutConfig error:', err);
      throw err;
    }
  },

  async saveWorkoutDraft(token: string, draft: any): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/onboarding/workout/draft`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ draft }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save workout onboarding draft.');
      return data;
    } catch (err) {
      console.error('saveWorkoutDraft error:', err);
      throw err;
    }
  },

  async getWorkoutDraft(token: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/onboarding/workout/draft`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to retrieve workout onboarding draft.');
      return await response.json();
    } catch (err) {
      console.error('getWorkoutDraft error:', err);
      throw err;
    }
  },
};
