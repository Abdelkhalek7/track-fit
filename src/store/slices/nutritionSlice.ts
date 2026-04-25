import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DailyNutrition, DietPlan, FoodItem, FoodSearchResult } from '../../types/nutrition.types';

export interface NutritionState {
  selectedDate: string;
  dailyLog: DailyNutrition | null;
  isLoading: boolean;
  error: string | null;
  searchResults: FoodSearchResult[];
  isSearching: boolean;
  dietPlan: DietPlan | null;
}

const mockDate = new Date().toISOString().split('T')[0];

const initialState: NutritionState = {
  selectedDate: mockDate,
  dailyLog: {
    date: mockDate,
    totalCalories: 1850,
    goalCalories: 2500,
    proteinG: 140,
    carbsG: 220,
    fatG: 60,
    meals: [
      {
        id: '1',
        type: 'Breakfast',
        time: '7:40 AM',
        items: [
          { id: 'f1', name: 'Scrambled Eggs', quantity: 3, unit: 'eggs', calories: 270, proteinG: 25, carbsG: 1, fatG: 19 },
          { id: 'f2', name: 'Toast', quantity: 2, unit: 'slices', calories: 150, proteinG: 4, carbsG: 26, fatG: 2 },
        ]
      },
      {
        id: '2',
        type: 'Lunch',
        time: '12:15 PM',
        items: [
          { id: 'f3', name: 'Grilled Chicken', quantity: 180, unit: 'g', calories: 350, proteinG: 47, carbsG: 5, fatG: 16 }
        ]
      }
    ],
  },
  isLoading: false,
  error: null,
  searchResults: [],
  isSearching: false,
  dietPlan: {
    dailyCalorieGoal: 2500,
    proteinGoal: 200,
    carbsGoal: 250,
    fatGoal: 70,
  },
};

const nutritionSlice = createSlice({
  name: 'nutrition',
  initialState,
  reducers: {
    setSelectedDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload;
    },
    setSearchResults: (state, action: PayloadAction<FoodSearchResult[]>) => {
      state.searchResults = action.payload;
    },
    addFoodToMeal: (state, action: PayloadAction<{ mealId: string; food: FoodItem }>) => {
      if (state.dailyLog) {
        const meal = state.dailyLog.meals.find(m => m.id === action.payload.mealId);
        if (meal) {
          meal.items.push(action.payload.food);
          // Recalculate totals
          state.dailyLog.totalCalories += action.payload.food.calories;
          state.dailyLog.proteinG += action.payload.food.proteinG;
          state.dailyLog.carbsG += action.payload.food.carbsG;
          state.dailyLog.fatG += action.payload.food.fatG;
        }
      }
    },
    updateDietPlan: (state, action: PayloadAction<DietPlan>) => {
      state.dietPlan = action.payload;
    }
  },
});

export const { setSelectedDate, setSearchResults, addFoodToMeal, updateDietPlan } = nutritionSlice.actions;
export default nutritionSlice.reducer;
