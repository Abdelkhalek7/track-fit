import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WorkoutScreen } from '../screens/workout/WorkoutScreen';
import { ExerciseDetailScreen } from '../screens/workout/ExerciseDetailScreen';

const Stack = createNativeStackNavigator();

/**
 * Inner navigator for the Workout tab.
 * WorkoutScreen is the default (date nav + group picker / exercise list).
 * ExerciseDetailScreen is pushed when the user taps an exercise.
 */
export const WorkoutTabNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="WorkoutHome" component={WorkoutScreen} />
    <Stack.Screen
      name="ExerciseDetail"
      component={ExerciseDetailScreen}
      options={{ animation: 'slide_from_right' }}
    />
  </Stack.Navigator>
);
