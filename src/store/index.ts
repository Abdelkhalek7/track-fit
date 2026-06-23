import { configureStore, combineReducers } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import workoutReducer from "./slices/workoutSlice";
import nutritionReducer from "./slices/nutritionSlice";
import communityReducer from "./slices/communitySlice";
import aiReducer from "./slices/aiSlice";
import activityReducer from "./slices/activitySlice";
import activeWorkoutReducer from "./slices/activeWorkoutSlice";
import sensorSessionReducer from '../features/sensor-session/sensorSessionSlice';
import { baseApi } from "./api/baseApi";
import { workoutPersistenceMiddleware } from "./middleware/workoutPersistence";
import { authPersistenceMiddleware } from "./middleware/authPersistence";

const rootReducer = combineReducers({
  auth: authReducer,
  workout: workoutReducer,
  nutrition: nutritionReducer,
  community: communityReducer,
  ai: aiReducer,
  activity: activityReducer,
  activeWorkout: activeWorkoutReducer,
  sensorSession: sensorSessionReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      baseApi.middleware,
      workoutPersistenceMiddleware as any,
      authPersistenceMiddleware as any,
    ),
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
