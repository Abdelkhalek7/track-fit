import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '../common/AppText';
import { Colors } from '../../constants/colors';
import { PlannedExercise } from '../../types/planner.types';

interface ExerciseCardProps {
  exercise: PlannedExercise;
  onToggleSet: (setId: string) => void;
  readonly?: boolean;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  onToggleSet,
  readonly = false,
}) => {
  const completedSets = exercise.sets.filter((s) => s.completed).length;
  const totalSets = exercise.sets.length;
  const progress = totalSets > 0 ? completedSets / totalSets : 0;

  // Progressive overload indicator
  const hasOverload = exercise.previousBest && exercise.sets.some(
    (s) => s.weightKg > (exercise.previousBest?.weightKg ?? 0)
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.muscleTag}>
            <AppText variant="caption" color={Colors.primary} style={styles.muscleText}>
              {exercise.muscleGroup}
            </AppText>
          </View>
          <AppText variant="heading2" color={Colors.textPrimary} style={styles.exerciseName}>
            {exercise.exerciseName}
          </AppText>
        </View>

        {/* Progress ring */}
        <View style={styles.progressCircle}>
          <AppText variant="caption" color={progress === 1 ? Colors.tertiary : Colors.textSecondary}>
            {completedSets}/{totalSets}
          </AppText>
        </View>
      </View>

      {/* Progressive Overload Badge */}
      {exercise.previousBest && (
        <View style={styles.overloadRow}>
          <MaterialCommunityIcons
            name={hasOverload ? 'trending-up' : 'trending-neutral'}
            size={14}
            color={hasOverload ? Colors.tertiary : Colors.textMuted}
          />
          <AppText variant="caption" color={hasOverload ? Colors.tertiary : Colors.textMuted}>
            {hasOverload ? ' Progressive Overload ↑' : ' '}
            Previous: {exercise.previousBest.weightKg}kg × {exercise.previousBest.reps}
          </AppText>
        </View>
      )}

      {/* Sets Table */}
      <View style={styles.setsContainer}>
        {/* Table Header */}
        <View style={styles.setRow}>
          <AppText variant="caption" color={Colors.textMuted} style={styles.setCol}>
            SET
          </AppText>
          <AppText variant="caption" color={Colors.textMuted} style={styles.weightCol}>
            KG
          </AppText>
          <AppText variant="caption" color={Colors.textMuted} style={styles.repsCol}>
            REPS
          </AppText>
          <AppText variant="caption" color={Colors.textMuted} style={styles.checkCol}>
            ✓
          </AppText>
        </View>

        {exercise.sets.map((set, idx) => (
          <TouchableOpacity
            key={set.id}
            style={[
              styles.setRow,
              styles.setDataRow,
              set.completed && styles.setCompleted,
            ]}
            onPress={() => !readonly && onToggleSet(set.id)}
            activeOpacity={readonly ? 1 : 0.6}
            disabled={readonly}
          >
            <AppText
              variant="bodyMd"
              color={set.completed ? Colors.textMuted : Colors.textPrimary}
              style={styles.setCol}
            >
              {idx + 1}
            </AppText>
            <AppText
              variant="bodyMd"
              color={set.completed ? Colors.textMuted : Colors.textPrimary}
              style={[styles.weightCol, styles.monoText]}
            >
              {set.weightKg}
            </AppText>
            <AppText
              variant="bodyMd"
              color={set.completed ? Colors.textMuted : Colors.textPrimary}
              style={[styles.repsCol, styles.monoText]}
            >
              {set.reps}
            </AppText>
            <View style={styles.checkCol}>
              <View
                style={[
                  styles.checkbox,
                  set.completed && styles.checkboxChecked,
                ]}
              >
                {set.completed && (
                  <MaterialCommunityIcons name="check" size={12} color={Colors.onPrimary} />
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Volume Indicator */}
      <View style={styles.volumeRow}>
        <AppText variant="caption" color={Colors.textMuted}>
          Volume:
        </AppText>
        <AppText variant="caption" color={Colors.textSecondary} style={styles.monoText}>
          {' '}
          {exercise.sets
            .filter((s) => s.completed)
            .reduce((v, s) => v + s.weightKg * s.reps, 0)
            .toLocaleString()}
          {' '}kg
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  headerLeft: {
    flex: 1,
  },
  muscleTag: {
    backgroundColor: 'rgba(77, 142, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  muscleText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overloadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(74, 225, 118, 0.06)',
    borderRadius: 8,
  },
  setsContainer: {
    marginBottom: 8,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  setDataRow: {
    paddingVertical: 10,
    borderRadius: 8,
    marginVertical: 1,
    paddingHorizontal: 4,
  },
  setCompleted: {
    backgroundColor: 'rgba(74, 225, 118, 0.04)',
  },
  setCol: {
    width: 36,
    textAlign: 'center',
  },
  weightCol: {
    flex: 1,
    textAlign: 'center',
  },
  repsCol: {
    flex: 1,
    textAlign: 'center',
  },
  checkCol: {
    width: 36,
    alignItems: 'center',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.tertiary,
    borderColor: Colors.tertiary,
  },
  monoText: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontWeight: '600',
  },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
});
