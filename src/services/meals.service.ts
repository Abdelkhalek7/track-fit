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

  /**
   * Fetch food nutrition data by its barcode (queries local DB first, falls back to Open Food Facts API)
   */
  async fetchFoodByBarcode(barcode: string, token: string): Promise<any> {
    // 1. Try local search first
    try {
      const localResults = await mealsService.searchFoods(barcode, token);
      if (localResults && localResults.length > 0) {
        return localResults[0]; // Match found in local DB!
      }
    } catch (e) {
      console.warn('Local database barcode search failed, trying public API:', e);
    }

    // 2. Fetch from Open Food Facts API
    try {
      const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
      if (!response.ok) throw new Error('Product not found in global database.');
      const json = await response.json();
      if (json.status !== 1 || !json.product) {
        throw new Error('Product not found in global database.');
      }

      const p = json.product;
      const nutriments = p.nutriments || {};

      // Map to standard food item structure
      return {
        _id: `barcode_${barcode}`,
        name_en: p.product_name_en || p.product_name || 'Scanned Food Product',
        name_ar: p.product_name_ar || p.product_name_tags?.find((t: string) => t.startsWith('ar:'))?.slice(3) || '',
        calories: Math.round(nutriments['energy-kcal_100g'] || nutriments['energy-kcal'] || 0),
        protein: Math.round((nutriments['proteins_100g'] || nutriments['proteins'] || 0) * 10) / 10,
        carbs: Math.round((nutriments['carbohydrates_100g'] || nutriments['carbohydrates'] || 0) * 10) / 10,
        fat: Math.round((nutriments['fat_100g'] || nutriments['fat'] || 0) * 10) / 10,
        fiber: Math.round((nutriments['fiber_100g'] || nutriments['fiber'] || 0) * 10) / 10,
        category: p.categories_tags?.[0]?.replace('en:', '') || 'Scanned',
      };
    } catch (err) {
      console.error('mealsService.fetchFoodByBarcode error:', err);
      throw err;
    }
  },
};
