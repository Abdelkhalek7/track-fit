import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DailyDashboardScreen } from '../screens/workout/DailyDashboardScreen';
import { ActiveWorkoutScreen } from '../screens/workout/ActiveWorkoutScreen';
import { WorkoutSummaryScreen } from '../screens/workout/WorkoutSummaryScreen';

const Stack = createNativeStackNavigator();

export const WorkoutNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DailyDashboard" component={DailyDashboardScreen} />
      <Stack.Screen name="ActiveWorkout" component={ActiveWorkoutScreen} />
      <Stack.Screen name="WorkoutSummary" component={WorkoutSummaryScreen} />
    </Stack.Navigator>
  );
};
