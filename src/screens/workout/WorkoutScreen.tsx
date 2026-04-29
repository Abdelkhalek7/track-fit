import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MainStackParamList } from '../../types/navigation.types';
import { Colors } from '../../constants/colors';
import { useWorkout } from '../../hooks/useWorkout';
import { useSensor } from '../../hooks/useSensor';
import { RepsCounter } from '../../components/workout/RepsCounter';
import { MotionChart } from '../../components/workout/MotionChart';
import { WorkoutSummaryCard } from '../../components/workout/WorkoutSummaryCard';
import { ProgressOverviewCard } from '../../components/workout/ProgressOverviewCard';
import { SensorStatusBadge } from '../../components/workout/SensorStatusBadge';
import { SplitOnboardingFlow } from '../../features/onboarding/split/screens/SplitOnboardingFlow';
import { useSplitOnboardingStore } from '../../features/onboarding/split/store/splitOnboardingStore';
import { PersistedUserConfig } from '../../features/onboarding/split/types/splitOnboarding.types';

const USER_CONFIG_KEY = '@fit_app/user_split';

export const WorkoutScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const workoutState = useWorkout();
  const sensorState = useSensor();
  
  // Onboarding state
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  
  // We need to listen to store changes in case onboarding just finished
  const currentStep = useSplitOnboardingStore(state => state.currentStep);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const configStr = await AsyncStorage.getItem(USER_CONFIG_KEY);
        if (configStr) {
          const config = JSON.parse(configStr) as PersistedUserConfig;
          setIsOnboardingComplete(config.splitOnboardingComplete);
        } else {
          setIsOnboardingComplete(false);
        }
      } catch (e) {
        console.error('Failed to check onboarding status', e);
        setIsOnboardingComplete(false);
      } finally {
        setIsCheckingOnboarding(false);
      }
    };
    checkOnboardingStatus();
  }, [currentStep]); // Re-check when onboarding flow might have updated it (e.g. going back to step 0 or finishing)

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
  }, [workoutState.currentExercise, workoutState.selectExercise]);

  if (isCheckingOnboarding) {
    return (
      <View style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  // If not complete and we are not in a skipped state (skipped state is handled by the Flow component returning null or we can handle it here)
  // Actually, if skipOnboarding is called, it resets draft to step 0. 
  // Let's rely on SplitOnboardingFlow to render the Gate Screen (step 0). 
  // The user can "Skip for now", which leaves them on step 0, but we need to hide the flow then.
  // Wait, if currentStep === 0 and they tapped "Skip", how does WorkoutScreen know?
  // Let's modify the store to track `isSkipped` session state.
  
  if (!isOnboardingComplete && !useSplitOnboardingStore.getState().draft.isSkipped) {
      // Actually, we haven't added isSkipped to store yet. 
      // Let's just render the flow. If the user skips, the flow can set a local flag or we can just update the store.
      // Wait, let's use the currentStep logic: if it's 0, GateScreen shows. 
      // We will need to update the store to handle skip.
  }

  return (
    <SafeAreaView style={styles.safeArea}>
       {!isOnboardingComplete && currentStep > -1 ? (
          <SplitOnboardingFlow />
       ) : (
        <ScrollView contentContainerStyle={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.greeting}>Welcome Back, User</Text>
            <SensorStatusBadge
              connected={sensorState.connected}
              deviceName={sensorState.deviceName}
            />
          </View>
          
          {!isOnboardingComplete && (
              <View style={styles.setupBanner}>
                  <Text style={styles.setupBannerText}>Finish setting up your workout split.</Text>
                  <TouchableOpacity onPress={() => useSplitOnboardingStore.getState().setStep(1)}>
                      <Text style={styles.setupBannerAction}>Resume</Text>
                  </TouchableOpacity>
              </View>
          )}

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
       )}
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
  setupBanner: {
      backgroundColor: `${Colors.primary}20`,
      padding: 12,
      borderRadius: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
      borderWidth: 1,
      borderColor: Colors.primary,
  },
  setupBannerText: {
      color: Colors.textPrimary,
      fontSize: 14,
  },
  setupBannerAction: {
      color: Colors.primary,
      fontWeight: 'bold',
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
