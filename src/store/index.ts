import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import workoutReducer from "./slices/workoutSlice";
import nutritionReducer from "./slices/nutritionSlice";
import communityReducer from "./slices/communitySlice";
import aiReducer from "./slices/aiSlice";
import activityReducer from "./slices/activitySlice";
import plannerReducer from "./slices/plannerSlice";
import activeWorkoutReducer from "./slices/activeWorkoutSlice";
import { baseApi } from "./api/baseApi";
import { workoutPersistenceMiddleware } from "./middleware/workoutPersistence";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    workout: workoutReducer,
    nutrition: nutritionReducer,
    community: communityReducer,
    ai: aiReducer,
    activity: activityReducer,
    planner: plannerReducer,
    activeWorkout: activeWorkoutReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      baseApi.middleware,
      workoutPersistenceMiddleware as any,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
