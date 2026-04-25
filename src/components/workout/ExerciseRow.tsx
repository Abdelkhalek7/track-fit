import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Exercise } from '../../types/workout.types';

interface ExerciseRowProps {
  exercise: Exercise;
  isSelected: boolean;
  onSelect: (exercise: Exercise) => void;
}

export const ExerciseRow = ({ exercise, isSelected, onSelect }: ExerciseRowProps) => {
  return (
    <TouchableOpacity
      style={[styles.container, isSelected && styles.selectedContainer]}
      onPress={() => onSelect(exercise)}
    >
      <Text style={styles.name}>{exercise.name}</Text>
      {isSelected && <Text style={styles.selectedLabel}>← Selected</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  selectedContainer: {
    backgroundColor: 'rgba(77, 142, 255, 0.1)',
  },
  name: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  selectedLabel: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
});
