import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types/navigation.types';
import { Colors } from '../../constants/colors';
import { useWorkout } from '../../hooks/useWorkout';
import { useSensor } from '../../hooks/useSensor';
import { RepsCounter } from '../../components/workout/RepsCounter';
import { MotionChart } from '../../components/workout/MotionChart';
import { WorkoutSummaryCard } from '../../components/workout/WorkoutSummaryCard';
import { ProgressOverviewCard } from '../../components/workout/ProgressOverviewCard';
import { SensorStatusBadge } from '../../components/workout/SensorStatusBadge';

export const WorkoutScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const workoutState = useWorkout();
  const sensorState = useSensor();

  // Test data seeding
  useEffect(() => {
    if (!workoutState.currentExercise) {
      workoutState.selectExercise({
        id: '6',
        name: 'Dumbbell Curl',
        category: 'BICEPS',
        muscleGroups: ['Biceps'],
      });
    }
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome Back, User</Text>
          <SensorStatusBadge
            connected={sensorState.connected}
            deviceName={sensorState.deviceName}
          />
        </View>

        {/* Exercise Selector */}
        <TouchableOpacity
          style={styles.selectorCard}
          onPress={() => navigation.navigate('ExerciseSelector')}
        >
          <View>
            <Text style={styles.selectorLabel}>CURRENT EXERCISE</Text>
            <Text style={styles.exerciseName}>
              {workoutState.currentExercise?.name || 'Select Exercise'}
            </Text>
          </View>
          <Text style={styles.chevron}>▼</Text>
        </TouchableOpacity>

        {/* Active Session Content */}
        {!workoutState.summary ? (
          <>
            <RepsCounter
              reps={workoutState.reps}
              range={workoutState.range}
              tempo={workoutState.tempo}
              status={workoutState.status}
            />

            <View style={styles.chartContainer}>
              <MotionChart
                data={workoutState.motionData}
                isLive={workoutState.isActive}
                repMarkers={workoutState.repMarkers}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.actionButton,
                workoutState.isActive ? styles.stopButton : styles.startButton,
                (!sensorState.connected && !workoutState.isActive) && styles.disabledButton
              ]}
              onPress={workoutState.isActive ? workoutState.stopSession : workoutState.startSession}
              disabled={!sensorState.connected && !workoutState.isActive}
            >
              <Text style={styles.actionButtonText}>
                {workoutState.isActive ? 'STOP WORKOUT' : 'START WORKOUT'}
              </Text>
            </TouchableOpacity>

            {!sensorState.connected && !workoutState.isActive && (
              <TouchableOpacity style={styles.connectPrompt} onPress={sensorState.connectToSensor}>
                <Text style={styles.connectPromptText}>Connect Sensor to Start</Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <WorkoutSummaryCard
            summary={workoutState.summary!}
            reachedFailure={workoutState.reachedFailure}
          />
        )}

        {/* Progress Overview Section */}
        <ProgressOverviewCard />

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  greeting: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  selectorCard: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  selectorLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  exerciseName: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  chevron: {
    color: Colors.textMuted,
    fontSize: 16,
  },
  chartContainer: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingBottom: 8,
    marginBottom: 16,
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    borderWidth: 1,
  },
  startButton: {
    backgroundColor: Colors.danger,
    borderColor: 'rgba(239, 68, 68, 0.5)',
  },
  stopButton: {
    backgroundColor: Colors.surfaceAlt,
    borderColor: Colors.border,
  },
  disabledButton: {
    backgroundColor: Colors.surfaceAlt,
    borderColor: Colors.border,
    opacity: 0.5,
  },
  actionButtonText: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  connectPrompt: {
    marginTop: 12,
    alignItems: 'center',
  },
  connectPromptText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
