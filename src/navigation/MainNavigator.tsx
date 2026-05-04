import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TabNavigator } from "./TabNavigator";
// Nutrition Screens
import { LogMealScreen } from "../screens/nutrition/LogMealScreen";
import { DietPlanScreen } from "../screens/nutrition/DietPlanScreen";
// Workout Screens
import { ExerciseSelectorScreen } from "../screens/workout/ExerciseSelectorScreen";
import { WorkoutNavigator } from "./WorkoutNavigator";
// Community Screens
import { PostDetailScreen } from "../screens/community/PostDetailScreen";
import { CreatePostScreen } from "../screens/community/CreatePostScreen";
import { UserProfileScreen } from "../screens/community/UserProfileScreen";
// Activity Screens
import { ExerciseProgressScreen } from "../screens/activity/ExerciseProgressScreen";

import { MainStackParamList } from "../types/navigation.types";

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, animation: "slide_from_right" }}
    >
      <Stack.Screen name="Tabs" component={TabNavigator} />

      {/* Nutrition Stack extensions */}
      <Stack.Screen name="LogMeal" component={LogMealScreen} />
      <Stack.Screen name="DietPlan" component={DietPlanScreen} />

      {/* Workout Stack extensions */}
      <Stack.Screen
        name="ExerciseSelector"
        component={ExerciseSelectorScreen}
      />
      <Stack.Screen name="WorkoutStack" component={WorkoutNavigator} />

      {/* Community Stack extensions */}
      <Stack.Screen name="PostDetail" component={PostDetailScreen} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} />

      {/* Activity Stack extensions */}
      <Stack.Screen
        name="ExerciseProgress"
        component={ExerciseProgressScreen}
      />
    </Stack.Navigator>
  );
};
