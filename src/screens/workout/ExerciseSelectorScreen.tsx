import React, { useState } from 'react';
import { View, Text, TextInput, SectionList, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../../constants/colors';
import { ExerciseRow } from '../../components/workout/ExerciseRow';
import { useWorkout } from '../../hooks/useWorkout';
import { Exercise } from '../../types/workout.types';

// Dummy data for testing
const EXERCISES: Exercise[] = [
  { id: '1', name: 'Bench Press', category: 'CHEST', muscleGroups: ['Chest', 'Triceps'] },
  { id: '2', name: 'Dumbbell Fly', category: 'CHEST', muscleGroups: ['Chest'] },
  { id: '3', name: 'Push-Up', category: 'CHEST', muscleGroups: ['Chest', 'Triceps', 'Core'] },
  { id: '4', name: 'Lat Pulldown', category: 'BACK', muscleGroups: ['Lats', 'Biceps'] },
  { id: '5', name: 'Bent-Over Row', category: 'BACK', muscleGroups: ['Back', 'Biceps'] },
  { id: '6', name: 'Dumbbell Curl', category: 'BICEPS', muscleGroups: ['Biceps'] },
  { id: '7', name: 'Barbell Curl', category: 'BICEPS', muscleGroups: ['Biceps'] },
];

export const ExerciseSelectorScreen = () => {
  const navigation = useNavigation();
  const { currentExercise, selectExercise } = useWorkout();
  const [search, setSearch] = useState('');

  const filteredExercises = EXERCISES.filter(ex =>
    ex.name.toLowerCase().includes(search.toLowerCase())
  );

  const sections = Array.from(new Set(filteredExercises.map(ex => ex.category))).map(category => ({
    title: category,
    data: filteredExercises.filter(ex => ex.category === category),
  }));

  const handleSelect = (exercise: Exercise) => {
    selectExercise(exercise);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backText}>← Select Exercise</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.searchInput}
            placeholder="🔍 Search exercises..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ExerciseRow
              exercise={item}
              isSelected={currentExercise?.id === item.id}
              onSelect={handleSelect}
            />
          )}
          renderSectionHeader={({ section: { title } }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{title}</Text>
            </View>
          )}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    marginBottom: 16,
  },
  backText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  searchInput: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    color: Colors.textPrimary,
    fontSize: 16,
  },
  sectionHeader: {
    backgroundColor: Colors.surfaceAlt,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
});
