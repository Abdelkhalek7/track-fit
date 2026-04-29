import { useState, useMemo } from 'react';
import { MASTER_EXERCISE_LIST } from '../constants/masterExerciseList';
import { EquipmentType, MuscleGroup, Exercise } from '../types/splitOnboarding.types';
import AsyncStorage from '@react-native-async-storage/async-storage';

// In a real app we'd fetch custom exercises from AsyncStorage or global store here too
const USER_CONFIG_KEY = '@fit_app/user_split';

export const useExerciseSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleGroup[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentType[]>([]);
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);

  // We could add an effect here to load custom exercises if they were in user config

  const toggleMuscleFilter = (muscle: MuscleGroup) => {
    setSelectedMuscles((prev) =>
      prev.includes(muscle) ? prev.filter((m) => m !== muscle) : [...prev, muscle]
    );
  };

  const toggleEquipmentFilter = (eq: EquipmentType) => {
    setSelectedEquipment((prev) =>
      prev.includes(eq) ? prev.filter((e) => e !== eq) : [...prev, eq]
    );
  };

  const addCustomExercise = (exercise: Exercise) => {
    setCustomExercises(prev => [...prev, exercise]);
    // Optionally persist this immediately to AsyncStorage so it's not lost
  }

  const filteredExercises = useMemo(() => {
    let result = [...MASTER_EXERCISE_LIST, ...customExercises];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((e) => e.name.toLowerCase().includes(q));
    }

    if (selectedMuscles.length > 0) {
      result = result.filter((e) =>
        selectedMuscles.includes(e.primaryMuscle) ||
        e.secondaryMuscles?.some(m => selectedMuscles.includes(m))
      );
    }

    if (selectedEquipment.length > 0) {
      result = result.filter((e) => selectedEquipment.includes(e.equipment));
    }

    return result;
  }, [searchQuery, selectedMuscles, selectedEquipment, customExercises]);

  return {
    searchQuery,
    setSearchQuery,
    selectedMuscles,
    toggleMuscleFilter,
    selectedEquipment,
    toggleEquipmentFilter,
    filteredExercises,
    addCustomExercise
  };
};
