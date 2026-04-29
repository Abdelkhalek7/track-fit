import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../../components/common/AppText';
import { Colors } from '../../../../constants/colors';
import { useSplitOnboardingStore } from '../store/splitOnboardingStore';
import { useDraftPersistence } from '../hooks/useDraftPersistence';
import { OnboardingProgressBar } from '../components/OnboardingProgressBar';

// Screens
import { SplitGateScreen } from './SplitGateScreen';
import { SplitSelectionScreen } from './SplitSelectionScreen';
import { DayAssignmentScreen } from './DayAssignmentScreen';
import { ExerciseSelectionScreen } from './ExerciseSelectionScreen';
import { SplitReviewScreen } from './SplitReviewScreen';

export const SplitOnboardingFlow = () => {
  const { currentStep, setStep, hydrate, draft, skipOnboarding } = useSplitOnboardingStore();
  const [isReady, setIsReady] = useState(false);

  // Initialize draft from AsyncStorage
  useEffect(() => {
    const init = async () => {
      await hydrate();
      setIsReady(true);
    };
    init();
  }, []);

  // Activate auto-save
  useDraftPersistence();

  if (!isReady) {
    return <View style={styles.container} />; // Or a splash screen
  }

  // Handle flow completion (this could also be handled by navigation if we use React Navigation for the flow itself)
  // For now, we are keeping it as a self-contained component overlay.
  if (currentStep === 0) {
    return <SplitGateScreen onStart={() => setStep(1)} onSkip={() => skipOnboarding()} />;
  }

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.headerArea}>
        <OnboardingProgressBar currentStep={currentStep} totalSteps={4} />
      </SafeAreaView>

      <View style={styles.stepContainer}>
        {currentStep === 1 && (
          <SplitSelectionScreen
            onNext={() => setStep(2)}
            onBack={() => setStep(0)}
          />
        )}
        {currentStep === 2 && (
          <DayAssignmentScreen
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}
        {currentStep === 3 && (
          <ExerciseSelectionScreen
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
          />
        )}
        {currentStep === 4 && (
          <SplitReviewScreen
            onBack={() => setStep(3)}
            onEditDay={(dayId) => {
              // We could pass activeDayId down, but simple back goes to step 3
              setStep(3);
            }}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerArea: {
    backgroundColor: Colors.background,
  },
  stepContainer: {
    flex: 1,
  },
});
