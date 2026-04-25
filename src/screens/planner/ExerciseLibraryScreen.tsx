import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, SectionList, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { AppText } from '../../components/common/AppText';
import { MainStackParamList } from '../../types/navigation.types';

type NavigationProp = NativeStackNavigationProp<MainStackParamList>;
type ExerciseLibraryRouteProp = RouteProp<MainStackParamList, 'ExerciseLibrary'>;

const EXERCISES_DB = [
  { muscleGroup: 'Chest', exercises: ['Barbell Bench Press (Flat)', 'Incline Barbell Bench Press', 'Decline Bench Press', 'Dumbbell Bench Press (Flat)', 'Incline Dumbbell Press', 'Dumbbell Fly', 'Cable Fly (Low / Mid / High)', 'Chest Dip', 'Machine Chest Press', 'Push-Up', 'Pec Deck Machine'] },
  { muscleGroup: 'Back', exercises: ['Barbell Row (Bent-Over)', 'Pendlay Row', 'Dumbbell Row (Single-Arm)', 'Seated Cable Row', 'T-Bar Row', 'Lat Pulldown (Wide Grip)', 'Lat Pulldown (Close Grip)', 'Pull-Up / Chin-Up', 'Deadlift (Conventional)', 'Sumo Deadlift', 'Rack Pull', 'Face Pull', 'Hyperextension', 'Meadows Row'] },
  { muscleGroup: 'Shoulders', exercises: ['Overhead Press (Standing)', 'Seated Dumbbell Press', 'Arnold Press', 'Lateral Raises', 'Cable Lateral Raises', 'Front Raises', 'Reverse Fly (Bent Over)', 'Machine Shoulder Press', 'Upright Row', 'Behind-the-Neck Press', 'Face Pull'] },
  { muscleGroup: 'Biceps', exercises: ['Barbell Curl (Standing)', 'EZ-Bar Curl', 'Dumbbell Curl (Standing)', 'Hammer Curl', 'Incline Dumbbell Curl', 'Preacher Curl', 'Concentration Curl', 'Cable Curl', 'Spider Curl', 'Reverse Curl'] },
  { muscleGroup: 'Triceps', exercises: ['Close-Grip Bench Press', 'Tricep Pushdown (Cable)', 'Overhead Tricep Extension', 'Skull Crushers (EZ-Bar)', 'Tricep Dips', 'Cable Overhead Extension', 'Kickbacks', 'Diamond Push-Ups'] },
  { muscleGroup: 'Quads', exercises: ['Barbell Back Squat', 'Front Squat', 'Leg Press', 'Hack Squat', 'Bulgarian Split Squat', 'Walking Lunges', 'Leg Extension', 'Goblet Squat', 'Sissy Squat', 'Step-Ups'] },
  { muscleGroup: 'Hamstrings', exercises: ['Romanian Deadlift', 'Stiff-Leg Deadlift', 'Lying Leg Curl', 'Seated Leg Curl', 'Nordic Hamstring Curl', 'Good Mornings', 'Single-Leg RDL', 'Cable Pull-Through'] },
  { muscleGroup: 'Glutes', exercises: ['Hip Thrust (Barbell)', 'Glute Bridge', 'Cable Kickback', 'Sumo Squat', 'Frog Pumps'] },
  { muscleGroup: 'Calves', exercises: ['Standing Calf Raise (Machine)', 'Seated Calf Raise', 'Donkey Calf Raise', 'Smith Machine Calf Raise', 'Single-Leg Calf Raise'] },
  { muscleGroup: 'Abs / Core', exercises: ['Hanging Leg Raise', 'Cable Crunch', 'Ab Rollout', 'Plank', 'Russian Twist', 'Decline Sit-Up', 'Woodchop (Cable)', 'Dead Bug', 'Pallof Press'] },
  { muscleGroup: 'Forearms', exercises: ['Wrist Curl', 'Reverse Wrist Curl', "Farmer's Walk", 'Plate Pinch Hold'] },
];

export const ExerciseLibraryScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ExerciseLibraryRouteProp>();
  const onSelectExercises = route.params?.onSelectExercises;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExercises, setSelectedExercises] = useState<Set<string>>(new Set());

  const filteredSections = useMemo(() => {
    if (!searchQuery) {
      return EXERCISES_DB.map(section => ({ title: section.muscleGroup, data: section.exercises }));
    }
    const query = searchQuery.toLowerCase();
    const result: { title: string; data: string[] }[] = [];

    EXERCISES_DB.forEach(section => {
      const matchedExercises = section.exercises.filter(e => e.toLowerCase().includes(query));
      if (matchedExercises.length > 0) {
        result.push({ title: section.muscleGroup, data: matchedExercises });
      }
    });

    return result;
  }, [searchQuery]);

  const toggleSelect = (exercise: string) => {
    setSelectedExercises(prev => {
      const next = new Set(prev);
      if (next.has(exercise)) next.delete(exercise);
      else next.add(exercise);
      return next;
    });
  };

  const handleDone = () => {
    if (onSelectExercises && selectedExercises.size > 0) {
      onSelectExercises(Array.from(selectedExercises));
    }
    navigation.goBack();
  };

  const renderItem = ({ item }: { item: string }) => {
    const isSelected = selectedExercises.has(item);
    return (
      <TouchableOpacity
        style={[styles.exerciseRow, isSelected && styles.exerciseRowSelected]}
        onPress={() => toggleSelect(item)}
      >
        <AppText variant="bodyMd" color={isSelected ? Colors.primary : Colors.textPrimary} style={styles.exerciseName}>
          {item}
        </AppText>
        {isSelected && (
          <MaterialCommunityIcons name="check-circle" size={20} color={Colors.primary} />
        )}
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View style={styles.sectionHeader}>
      <AppText variant="label" color={Colors.textSecondary} style={styles.sectionTitle}>
        {section.title.toUpperCase()}
      </AppText>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <AppText variant="heading2" color={Colors.textPrimary}>
            Select Exercises
          </AppText>
          <View style={{ width: 44 }} />
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <MaterialCommunityIcons name="magnify" size={20} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search exercises..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialCommunityIcons name="close-circle" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* List */}
        <SectionList
          sections={filteredSections}
          keyExtractor={(item, index) => item + index}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
        />

        {/* Floating Action Button */}
        {selectedExercises.size > 0 && (
          <View style={styles.fabContainer}>
            <TouchableOpacity style={styles.fab} onPress={handleDone}>
              <AppText variant="bodyLg" color="#FFF" style={styles.fabText}>
                Add Selected ({selectedExercises.size})
              </AppText>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'flex-start' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 12,
    height: 44,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: Colors.textPrimary,
    fontFamily: 'SpaceGrotesk-Regular',
    fontSize: 14,
  },
  listContent: { paddingBottom: 100 },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginTop: 8,
  },
  sectionTitle: {
    letterSpacing: 1.5,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.03)',
  },
  exerciseRowSelected: {
    backgroundColor: 'rgba(77, 142, 255, 0.05)',
  },
  exerciseName: {
    flex: 1,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  fab: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontWeight: 'bold',
  },
});
