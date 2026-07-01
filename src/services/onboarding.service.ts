import { requestWithAuth } from './api.client';

export const onboardingService = {
  async getOnboardingStatus(token: string): Promise<{ nutritionComplete: boolean; workoutComplete: boolean }> {
    return requestWithAuth<{ nutritionComplete: boolean; workoutComplete: boolean }>('/onboarding/status', {
      method: 'GET',
    });
  },

  async saveNutritionConfig(token: string, config: { userProfile: any; dietPlan: any }): Promise<any> {
    return requestWithAuth<any>('/onboarding/nutrition', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  },

  async getNutritionConfig(token: string): Promise<any> {
    return requestWithAuth<any>('/onboarding/nutrition', {
      method: 'GET',
    });
  },

  async saveWorkoutConfig(token: string, config: any): Promise<any> {
    return requestWithAuth<any>('/onboarding/workout', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  },

  async getWorkoutConfig(token: string): Promise<any> {
    return requestWithAuth<any>('/onboarding/workout', {
      method: 'GET',
    });
  },

  async saveWorkoutDraft(token: string, draft: any): Promise<any> {
    return requestWithAuth<any>('/onboarding/workout/draft', {
      method: 'POST',
      body: JSON.stringify({ draft }),
    });
  },

  async getWorkoutDraft(token: string): Promise<any> {
    return requestWithAuth<any>('/onboarding/workout/draft', {
      method: 'GET',
    });
  },
};
