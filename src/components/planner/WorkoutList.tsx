import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '../common/AppText';
import { Colors } from '../../constants/colors';
import { ExerciseCard } from './ExerciseCard';
import { WorkoutSession } from '../../types/planner.types';

interface WorkoutListProps {
  workout: WorkoutSession;
  onToggleSet: (exerciseId: string, setId: string) => void;
  onRemoveWorkout?: () => void;
  readonly?: boolean;
}

export const WorkoutList: React.FC<WorkoutListProps> = ({
  workout,
  onToggleSet,
  onRemoveWorkout,
  readonly = false,
}) => {
  const totalExercises = workout.exercises.length;
  const completedExercises = workout.exercises.filter((ex) =>
    ex.sets.every((s) => s.completed)
  ).length;

  return (
    <View style={styles.container}>
      {/* Workout Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name="dumbbell" size={18} color={Colors.primary} />
          </View>
          <View style={styles.headerInfo}>
            <AppText variant="heading2" color={Colors.textPrimary}>
              {workout.name}
            </AppText>
            <AppText variant="caption" color={Colors.textMuted}>
              {totalExercises} exercises
              {' · '}
              {workout.totalVolume > 0
                ? `${workout.totalVolume.toLocaleString()} kg`
                : 'Not started'}
            </AppText>
          </View>
        </View>

        <View style={styles.headerRight}>
          {workout.completed ? (
            <View style={styles.completedBadge}>
              <MaterialCommunityIcons name="check-circle" size={15} color={Colors.tertiary} />
              <AppText variant="caption" color={Colors.tertiary} style={styles.badgeText}>
                Done
              </AppText>
            </View>
          ) : totalExercises > 0 ? (
            <View style={styles.progressBadge}>
              <AppText variant="caption" color={Colors.primary} style={styles.badgeText}>
                {completedExercises}/{totalExercises}
              </AppText>
            </View>
          ) : null}

          {!readonly && onRemoveWorkout && (
            <TouchableOpacity style={styles.moreBtn} onPress={onRemoveWorkout}>
              <MaterialCommunityIcons name="close" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Progress Bar */}
      {totalExercises > 0 && (
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${(completedExercises / totalExercises) * 100}%`,
                backgroundColor: workout.completed ? Colors.tertiary : Colors.primary,
              },
            ]}
          />
        </View>
      )}

      {/* Exercise Cards */}
      <View style={styles.exerciseList}>
        {workout.exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            onToggleSet={(setId) => onToggleSet(exercise.id, setId)}
            readonly={readonly}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(77, 142, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(74, 225, 118, 0.1)',
  },
  progressBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(77, 142, 255, 0.1)',
  },
  badgeText: {
    fontWeight: '600',
    fontSize: 11,
  },
  moreBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBarTrack: {
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.surfaceAlt,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 1.5,
  },
  exerciseList: {
    gap: 0,
  },
});
