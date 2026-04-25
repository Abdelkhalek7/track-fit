import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { WorkoutSummary } from '../../types/workout.types';

interface WorkoutSummaryProps {
  summary: WorkoutSummary;
  reachedFailure: boolean;
}

export const WorkoutSummaryCard = ({ summary, reachedFailure }: WorkoutSummaryProps) => {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.label}>WORKOUT SUMMARY</Text>
        <View style={styles.statsRow}>
          <Text style={styles.number}>{summary.totalReps}</Text>
          <Text style={styles.unit}>REPS</Text>
        </View>
      </View>

      <View style={[styles.badge, reachedFailure ? styles.badgeFailure : styles.badgeSuccess]}>
        <Text style={[styles.badgeText, reachedFailure ? styles.textFailure : styles.textSuccess]}>
          {reachedFailure ? 'REACHED FAILURE' : 'COMPLETED'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  number: {
    color: Colors.textPrimary,
    fontSize: 32,
    fontWeight: '700',
  },
  unit: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  badgeFailure: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  badgeSuccess: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  textFailure: {
    color: Colors.danger,
  },
  textSuccess: {
    color: Colors.success,
  },
});
