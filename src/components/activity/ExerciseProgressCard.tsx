import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ExerciseProgression } from '../../types/activity.types';
import { Colors } from '../../constants/colors';

interface ExerciseProgressCardProps {
  progressions: ExerciseProgression[];
  onPressExercise: (id: string) => void;
}

export const ExerciseProgressCard = ({ progressions, onPressExercise }: ExerciseProgressCardProps) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>EXERCISE PROGRESSION</Text>
        <TouchableOpacity>
          <MaterialIcons name="more-horiz" size={20} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.list}>
        {progressions.map((prog, index) => (
          <TouchableOpacity
            key={index}
            style={styles.row}
            onPress={() => onPressExercise(prog.exerciseId)}
          >
            <Text style={styles.exerciseName}>{prog.exercise}</Text>
            <View style={styles.dots}>
              <View style={[styles.dot, styles.dotInactive]} />
              <View style={[styles.dot, styles.dotInactive]} />
              <View style={[styles.dot, prog.trend === 'improving' ? styles.dotActive : styles.dotInactive]} />
              <View style={[styles.dot, styles.dotInactive]} />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#161B27',
    borderWidth: 1,
    borderColor: '#1E2A3A',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E2A3A',
    marginBottom: 16,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontFamily: 'Inter',
    fontWeight: '600',
    letterSpacing: 1,
  },
  list: {
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: 'Inter',
  },
  dots: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotInactive: {
    backgroundColor: Colors.border,
  },
  dotActive: {
    backgroundColor: Colors.tertiary,
    shadowColor: Colors.tertiary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
});
