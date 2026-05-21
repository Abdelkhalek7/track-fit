import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DailyNutrition, DietPlan, FoodItem, FoodSearchResult, NutritionUserProfile } from '../../types/nutrition.types';

export interface NutritionState {
  selectedDate: string;
  dailyLog: DailyNutrition | null;
  isLoading: boolean;
  error: string | null;
  searchResults: FoodSearchResult[];
  isSearching: boolean;
  dietPlan: DietPlan | null;
  onboardingComplete: boolean;
  userProfile: NutritionUserProfile | null;
}

const mockDate = new Date().toISOString().split('T')[0];

const initialState: NutritionState = {
  selectedDate: mockDate,
  dailyLog: null,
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
  onboardingComplete: false,
  userProfile: null,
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
    setDailyLog: (state, action: PayloadAction<DailyNutrition | null>) => {
      state.dailyLog = action.payload;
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
      if (state.dailyLog) {
        state.dailyLog.goalCalories = action.payload.dailyCalorieGoal;
      }
    },
    completeOnboarding: (state, action: PayloadAction<{ userProfile: NutritionUserProfile; dietPlan: DietPlan }>) => {
      state.onboardingComplete = true;
      state.userProfile = action.payload.userProfile;
      state.dietPlan = action.payload.dietPlan;
      if (state.dailyLog) {
        state.dailyLog.goalCalories = action.payload.dietPlan.dailyCalorieGoal;
      }
    },
    resetOnboarding: (state) => {
      state.onboardingComplete = false;
      state.userProfile = null;
      state.dietPlan = {
        dailyCalorieGoal: 2500,
        proteinGoal: 200,
        carbsGoal: 250,
        fatGoal: 70,
      };
    },
    setNutritionOnboardingState: (state, action: PayloadAction<{ onboardingComplete: boolean; userProfile: NutritionUserProfile | null; dietPlan: DietPlan | null }>) => {
      state.onboardingComplete = action.payload.onboardingComplete;
      state.userProfile = action.payload.userProfile;
      if (action.payload.dietPlan) {
        state.dietPlan = action.payload.dietPlan;
        if (state.dailyLog) {
          state.dailyLog.goalCalories = action.payload.dietPlan.dailyCalorieGoal;
        }
      }
    },
  },
});

export const {
  setSelectedDate,
  setSearchResults,
  setDailyLog,
  addFoodToMeal,
  updateDietPlan,
  completeOnboarding,
  resetOnboarding,
  setNutritionOnboardingState,
} = nutritionSlice.actions;
export default nutritionSlice.reducer;
