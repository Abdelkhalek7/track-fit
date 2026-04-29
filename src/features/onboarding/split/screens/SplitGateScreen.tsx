import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../../components/common/AppText';
import { Colors } from '../../../../constants/colors';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSplitOnboardingStore } from '../store/splitOnboardingStore';

interface SplitGateScreenProps {
  onStart: () => void;
  onSkip: () => void;
}

export const SplitGateScreen: React.FC<SplitGateScreenProps> = ({ onStart, onSkip }) => {
  const { draft, isHydrated } = useSplitOnboardingStore();

  if (!isHydrated) {
      return null;
  }

  const hasDraft = draft.currentStep > 0 && draft.currentStep < 4;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="calendar-month-outline" size={80} color={Colors.primary} />
        </View>
        <AppText variant="heading1" style={styles.title}>Let&apos;s build your training plan</AppText>
        <AppText style={styles.subtitle}>
          This takes about 2 minutes. You can always edit it later.
        </AppText>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={onStart}
          accessibilityRole="button"
          accessibilityLabel={hasDraft ? "Continue your split setup" : "Start your split setup"}
        >
          <AppText style={styles.primaryButtonText}>
             {hasDraft ? 'Continue Setup' : 'Get Started'}
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.secondaryButton} 
          onPress={onSkip}
          accessibilityRole="button"
          accessibilityLabel="Skip setup for now"
        >
          <AppText style={styles.secondaryButtonText}>Skip for now</AppText>
        </TouchableOpacity>
        {hasDraft && (
            <AppText style={styles.draftBadge}>You were on Step {draft.currentStep} of 4</AppText>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: `${Colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
  footer: {
    padding: 24,
    gap: 16,
    paddingBottom: 40,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  draftBadge: {
      textAlign: 'center',
      color: Colors.primary,
      fontSize: 12,
      fontWeight: '600',
      marginTop: -8,
  }
});
