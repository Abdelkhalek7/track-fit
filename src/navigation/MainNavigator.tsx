import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TabNavigator } from "./TabNavigator";
// Nutrition Screens
import { LogMealScreen } from "../screens/nutrition/LogMealScreen";
import { DietPlanScreen } from "../screens/nutrition/DietPlanScreen";
// Community Screens
import { PostDetailScreen } from "../screens/community/PostDetailScreen";
import { CreatePostScreen } from "../screens/community/CreatePostScreen";
import { UserProfileScreen } from "../screens/community/UserProfileScreen";
// Activity Screens
import { ExerciseProgressScreen } from "../screens/activity/ExerciseProgressScreen";
<<<<<<< HEAD
// Profile Screens
import { ProfileScreen } from "../screens/profile/ProfileScreen";
import { SettingsScreen } from "../screens/profile/SettingsScreen";
=======
import { SensorLabScreen } from "../screens/developer/SensorLabScreen";
import { RecordingsScreen } from "../screens/developer/RecordingsScreen";
import { ProcessingLabScreen } from "../screens/developer/ProcessingLabScreen";
>>>>>>> ce4891e5ba71d1bece96db5077599cdef63ebdd1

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

      {/* Community Stack extensions */}
      <Stack.Screen name="PostDetail" component={PostDetailScreen} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} />

      {/* Activity Stack extensions */}
      <Stack.Screen
        name="ExerciseProgress"
        component={ExerciseProgressScreen}
      />
<<<<<<< HEAD

      {/* Profile Stack extensions */}
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
=======
      <Stack.Screen name="SensorLab" component={SensorLabScreen} />
      <Stack.Screen name="Recordings" component={RecordingsScreen} />
      <Stack.Screen name="ProcessingLab" component={ProcessingLabScreen} />
>>>>>>> ce4891e5ba71d1bece96db5077599cdef63ebdd1
    </Stack.Navigator>
  );
};
