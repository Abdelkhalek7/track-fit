import { API_URL } from '../config';

export const mealsService = {
  /**
   * Search the unified food database (Arabic and English)
   */
  async searchFoods(query: string, token: string): Promise<any[]> {
    try {
      const response = await fetch(`${API_URL}/foods/search?q=${encodeURIComponent(query)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to search food database.');
      return await response.json();
    } catch (err) {
      console.error('mealsService.searchFoods error:', err);
      throw err;
    }
  },

  /**
   * Retrieve meals and macro summaries for a specific date (YYYY-MM-DD)
   */
  async fetchMealsForDate(date: string, token: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/meals/today?date=${date}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to fetch daily logs.');
      return await response.json();
    } catch (err) {
      console.error('mealsService.fetchMealsForDate error:', err);
      throw err;
    }
  },

  /**
   * Log a new meal item (standard DB food or custom food)
   */
  async logMeal(mealData: any, token: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/meals`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mealData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to log meal.');
      return data;
    } catch (err) {
      console.error('mealsService.logMeal error:', err);
      throw err;
    }
  },

  /**
   * Log a batch of meal items in a single request
   */
  async logMealBatch(batchData: { mealType: string; date: string; items: any[] }, token: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/meals/batch`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(batchData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to log meal batch.');
      return data;
    } catch (err) {
      console.error('mealsService.logMealBatch error:', err);
      throw err;
    }
  },

  /**
   * Delete an existing logged meal item by its ID
   */
  async deleteMeal(mealId: string, token: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/meals/${mealId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to delete meal.');
      return data;
    } catch (err) {
      console.error('mealsService.deleteMeal error:', err);
      throw err;
    }
  },
};
