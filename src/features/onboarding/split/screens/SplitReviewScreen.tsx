import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Alert } from '../../../../utils/alertUtils';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../../components/common/AppText';
import { Colors } from '../../../../constants/colors';
import { useSplitOnboardingStore } from '../store/splitOnboardingStore';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface SplitReviewScreenProps {
  onBack: () => void;
  onEditGroup: (groupId: string) => void;
}

export const SplitReviewScreen: React.FC<SplitReviewScreenProps> = ({ onBack, onEditGroup }) => {
  const { draft, completeSplit, isSaving } = useSplitOnboardingStore();

  const handleSave = async () => {
    try {
      const hasEmptyGroups = draft.workoutGroups.some(g => g.exercises.length === 0);
      
      await completeSplit();
      
      if (hasEmptyGroups) {
        Alert.alert('Plan Saved', 'Some groups have no exercises. You can add them later.');
      }
    } catch (e) {
      console.error('Failed to complete split', e);
      Alert.alert('Error', 'Failed to save your plan. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <AppText variant="heading2" style={styles.title}>Here&apos;s your plan</AppText>
        <AppText style={styles.subtitle}>Review your workout groups before we finalize it.</AppText>

        <View style={styles.timeline}>
          {draft.workoutGroups.map((group, index) => {
            const isLast = index === draft.workoutGroups.length - 1;

            return (
              <View key={group.id} style={styles.timelineRow}>
                <View style={styles.timelineIndicator}>
                  <View style={styles.timelineDotActive} />
                  {!isLast && <View style={styles.timelineLine} />}
                </View>

                <View style={styles.dayCard}>
                  <View style={styles.dayHeader}>
                    <AppText style={styles.dayName}>GROUP {index + 1}</AppText>
                    <TouchableOpacity 
                      onPress={() => onEditGroup(group.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Edit ${group.label} exercises`}
                    >
                      <MaterialCommunityIcons name="pencil-outline" size={20} color={Colors.primary} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.dayContent}>
                    <AppText style={styles.workoutTitle}>{group.label}</AppText>
                    
                    <View style={styles.exerciseList}>
                      {group.exercises.length > 0 ? (
                        group.exercises.map((ex) => (
                          <AppText key={ex.id} style={styles.exerciseName}>• {ex.name}</AppText>
                        ))
                      ) : (
                        <View style={styles.warningBox}>
                           <MaterialCommunityIcons name="alert-circle-outline" size={16} color={Colors.warning} />
                           <AppText style={styles.warningText}>No exercises added</AppText>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={onBack} 
          disabled={isSaving}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
           <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]} 
          onPress={handleSave}
          disabled={isSaving}
          accessibilityRole="button"
          accessibilityLabel="Save and start training"
        >
          {isSaving ? (
            <ActivityIndicator color={Colors.background} />
          ) : (
            <AppText style={styles.saveText}>Save & Start Training</AppText>
          )}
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
    marginBottom: 32,
  },
  timeline: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
  },
  timelineIndicator: {
    width: 30,
    alignItems: 'center',
  },
  timelineDotActive: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    borderWidth: 2,
    marginTop: 6,
    zIndex: 1,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.border,
    marginTop: -4,
    marginBottom: -4,
  },
  dayCard: {
    flex: 1,
    paddingBottom: 24,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayName: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  dayContent: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  workoutTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 8,
  },
  exerciseList: {
    gap: 4,
  },
  exerciseName: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  warningBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: `${Colors.warning}15`,
      padding: 8,
      borderRadius: 6,
      marginTop: 8,
  },
  warningText: {
      color: Colors.warning,
      fontSize: 12,
      fontWeight: '600',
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
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
    flex: 1,
    marginLeft: 16,
    alignItems: 'center',
  },
  saveButtonDisabled: {
      opacity: 0.7,
  },
  saveText: {
    color: Colors.background,
    fontWeight: '700',
  },
});
