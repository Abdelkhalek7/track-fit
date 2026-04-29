import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../../components/common/AppText';
import { Colors } from '../../../../constants/colors';
import { useSplitOnboardingStore } from '../store/splitOnboardingStore';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface DayAssignmentScreenProps {
  onNext: () => void;
  onBack: () => void;
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const DayAssignmentScreen: React.FC<DayAssignmentScreenProps> = ({ onNext, onBack }) => {
  const { draft, assignDay, updateWorkoutLabel, addWorkoutDay, removeWorkoutDay } = useSplitOnboardingStore();

  // Need at least one workout day assigned to proceed
  const isNextDisabled = draft.weekSchedule.every((d) => d.workoutDayId === null);

  const handleAssign = (dayIndex: number) => {
    // Basic toggle logic for preset splits for now (cycle through available days + rest)
    // For custom, it should open a picker/modal. Keeping it simple for the skeleton.
    const currentAssignment = draft.weekSchedule[dayIndex].workoutDayId;
    if (currentAssignment === null) {
      if (draft.workoutDays.length > 0) {
        assignDay(dayIndex as any, draft.workoutDays[0].id);
      }
    } else {
       // find next
       const currentIndex = draft.workoutDays.findIndex(d => d.id === currentAssignment);
       if(currentIndex === draft.workoutDays.length - 1) {
           assignDay(dayIndex as any, null);
       } else {
           assignDay(dayIndex as any, draft.workoutDays[currentIndex + 1].id);
       }
    }
  };

  const handleRemoveDay = (id: string, label: string) => {
    const day = draft.workoutDays.find(d => d.id === id);
    if (day && day.exercises.length > 0) {
      Alert.alert(
        'Remove Workout Day?',
        `Removing '${label}' will also remove the ${day.exercises.length} exercise(s) assigned to it. Continue?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: () => removeWorkoutDay(id) }
        ]
      );
    } else {
      removeWorkoutDay(id);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <AppText variant="heading2" style={styles.title}>Assign your days</AppText>
        <AppText style={styles.subtitle}>Tap a day to cycle through workouts or set as Rest.</AppText>

        <View style={styles.grid}>
          {draft.weekSchedule.map((scheduleItem, index) => {
            // Shift index so Monday is first (assuming dayOfWeek 1=Mon, ..., 0=Sun in types)
            // But our map is 0-6. Let's just display sequentially based on the array order.
            // In a real app we'd map dayOfWeek to the correct label.
            const displayDayName = scheduleItem.dayOfWeek === 0 ? 'Sunday' : DAYS_OF_WEEK[scheduleItem.dayOfWeek - 1];
            
            const workoutDay = scheduleItem.workoutDayId 
              ? draft.workoutDays.find((d) => d.id === scheduleItem.workoutDayId)
              : null;

            return (
              <View key={index} style={styles.dayRow}>
                <AppText style={styles.dayLabel}>{displayDayName}</AppText>
                <TouchableOpacity 
                  style={[styles.pill, workoutDay ? styles.pillAssigned : styles.pillRest]}
                  onPress={() => handleAssign(index)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={`Assign workout for ${displayDayName}`}
                  accessibilityState={{ selected: !!workoutDay }}
                >
                  <AppText style={[styles.pillText, workoutDay && styles.pillTextAssigned]}>
                    {workoutDay ? workoutDay.label : 'Rest'}
                  </AppText>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
        
        {draft.isCustomSplit && (
            <View style={styles.customSection}>
                 <AppText variant="heading2" style={{marginBottom: 8}}>Manage Workouts</AppText>
                 {draft.workoutDays.map((wd) => (
                      <View key={wd.id} style={styles.customWorkoutRow}>
                           <AppText>{wd.label}</AppText>
                           <TouchableOpacity 
                             onPress={() => handleRemoveDay(wd.id, wd.label)}
                             accessibilityRole="button"
                             accessibilityLabel={`Remove workout day ${wd.label}`}
                           >
                               <MaterialCommunityIcons name="trash-can-outline" size={20} color={Colors.danger} />
                           </TouchableOpacity>
                      </View>
                 ))}
                 <TouchableOpacity 
                   style={styles.addWorkoutBtn} 
                   onPress={addWorkoutDay}
                   accessibilityRole="button"
                   accessibilityLabel="Add another workout day"
                 >
                      <MaterialCommunityIcons name="plus" size={20} color={Colors.primary} />
                      <AppText style={{color: Colors.primary}}>Add Workout Day</AppText>
                 </TouchableOpacity>
            </View>
        )}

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
  grid: {
    gap: 12,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dayLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 120,
    alignItems: 'center',
  },
  pillRest: {
    backgroundColor: Colors.surfaceAlt,
  },
  pillAssigned: {
    backgroundColor: `${Colors.primary}20`,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  pillText: {
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  pillTextAssigned: {
    color: Colors.primary,
  },
  customSection: {
      marginTop: 32,
      paddingTop: 24,
      borderTopWidth: 1,
      borderTopColor: Colors.border,
  },
  customWorkoutRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      backgroundColor: Colors.surface,
      paddingHorizontal: 16,
      borderRadius: 8,
      marginBottom: 8,
  },
  addWorkoutBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
      gap: 8,
      marginTop: 8,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: Colors.primary,
      borderRadius: 8,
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
