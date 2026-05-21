import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ExerciseListScreen } from '../screens/workout/ExerciseListScreen';
import { ExerciseDetailScreen } from '../screens/workout/ExerciseDetailScreen';
import { ActiveWorkoutScreen } from '../screens/workout/ActiveWorkoutScreen';
import { WorkoutSummaryScreen } from '../screens/workout/WorkoutSummaryScreen';

const Stack = createNativeStackNavigator();

export const WorkoutNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Step 1: List of exercises for the selected workout group */}
      <Stack.Screen name="ExerciseList" component={ExerciseListScreen} />
      {/* Step 2: Per-exercise detail with set logging + progressive overload */}
      <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} />
      {/* Legacy full-session view / finish screen entry point */}
      <Stack.Screen name="ActiveWorkout" component={ActiveWorkoutScreen} />
      <Stack.Screen name="WorkoutSummary" component={WorkoutSummaryScreen} />
    </Stack.Navigator>
  );
};
