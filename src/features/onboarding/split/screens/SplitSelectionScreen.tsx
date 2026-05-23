import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { Alert } from '../../../../utils/alertUtils';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../../components/common/AppText';
import { Colors } from '../../../../constants/colors';
import { useSplitOnboardingStore } from '../store/splitOnboardingStore';
import { PresetSplit, PRESET_SPLITS } from '../constants/presetSplits';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SplitCard } from '../components/SplitCard';

interface SplitSelectionScreenProps {
  onNext: () => void;
  onBack: () => void;
}

export const SplitSelectionScreen: React.FC<SplitSelectionScreenProps> = ({ onNext, onBack }) => {
  const { selectSplit, draft } = useSplitOnboardingStore();
  const [selectedId, setSelectedId] = useState<string | null>(draft.selectedSplitId);

  const handleSelect = (id: string, isCustom: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (selectedId === id) {
      setSelectedId(null);
      selectSplit('', false); // Clear
    } else {
      if (draft.selectedSplitId && draft.selectedSplitId !== id) {
        Alert.alert(
          'Change Split?',
          'Changing your split will reset your day assignments and exercises. Continue?',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Change', 
              style: 'destructive', 
              onPress: () => {
                setSelectedId(id);
                selectSplit(id, isCustom);
              } 
            }
          ]
        );
      } else {
        setSelectedId(id);
        selectSplit(id, isCustom);
      }
    }
  };

  const isNextDisabled = !selectedId;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <AppText variant="heading2" style={styles.title}>How do you train?</AppText>
        <AppText style={styles.subtitle}>Select a baseline split. You can customize the days next.</AppText>

        <View style={styles.list}>
          {PRESET_SPLITS.map((split) => (
            <SplitCard
              key={split.id}
              split={split}
              isSelected={selectedId === split.id}
              onSelect={() => handleSelect(split.id, false)}
            />
          ))}

          <TouchableOpacity
            style={[styles.customCard, selectedId === 'custom' && styles.customCardSelected]}
            onPress={() => handleSelect('custom', true)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Create a custom split"
          >
            <View style={styles.customCardHeader}>
              <MaterialCommunityIcons 
                name="pencil-outline" 
                size={24} 
                color={selectedId === 'custom' ? Colors.primary : Colors.textSecondary} 
              />
              <AppText variant="bodyLg" style={[styles.customTitle, selectedId === 'custom' && { color: Colors.primary }]}>
                Custom Split
              </AppText>
            </View>
            <AppText style={styles.customDesc}>Build your own weekly schedule from scratch.</AppText>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
           <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.nextButton, isNextDisabled && styles.nextButtonDisabled]} 
          onPress={onNext}
          disabled={isNextDisabled}
          accessibilityRole="button"
          accessibilityLabel="Go to next step"
        >
          <AppText style={[styles.nextText, isNextDisabled && styles.nextTextDisabled]}>Next →</AppText>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  list: {
    gap: 16,
  },
  customCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  customCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`, // 10% opacity
    borderStyle: 'solid',
  },
  customCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  customTitle: {
    color: Colors.textPrimary,
  },
  customDesc: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 24,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: Colors.surfaceAlt,
  },
  nextButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  nextButtonDisabled: {
    backgroundColor: Colors.surfaceAlt,
  },
  nextText: {
    color: Colors.background,
    fontWeight: '700',
  },
  nextTextDisabled: {
    color: Colors.textMuted,
  }
});
