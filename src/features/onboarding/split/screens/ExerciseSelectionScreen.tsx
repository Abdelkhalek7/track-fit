import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../../components/common/AppText';
import { Colors } from '../../../../constants/colors';
import { useSplitOnboardingStore } from '../store/splitOnboardingStore';
import { useExerciseSearch } from '../hooks/useExerciseSearch';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Exercise } from '../types/splitOnboarding.types';

interface ExerciseSelectionScreenProps {
  onNext: () => void;
  onBack: () => void;
}

export const ExerciseSelectionScreen: React.FC<ExerciseSelectionScreenProps> = ({ onNext, onBack }) => {
  const { draft, toggleExercise } = useSplitOnboardingStore();
  const { searchQuery, setSearchQuery, filteredExercises } = useExerciseSearch();
  const [activeGroupId, setActiveGroupId] = useState<string>(draft.workoutGroups[0]?.id || '');

  const activeGroup = draft.workoutGroups.find(d => d.id === activeGroupId);

  const renderExerciseItem = ({ item }: { item: Exercise }) => {
    const isSelected = activeGroup?.exercises.some(e => e.id === item.id);

    return (
      <TouchableOpacity 
        style={[styles.exerciseItem, isSelected && styles.exerciseItemSelected]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          toggleExercise(activeGroupId, item);
        }}
        activeOpacity={0.7}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isSelected }}
        accessibilityLabel={item.name}
      >
        <View style={styles.exerciseInfo}>
          <AppText style={styles.exerciseName}>{item.name}</AppText>
          <AppText style={styles.exerciseMeta}>{item.primaryMuscle.replace('_', ' ')} • {item.equipment}</AppText>
        </View>
        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
          {isSelected && <MaterialCommunityIcons name="check" size={16} color={Colors.background} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
         <AppText variant="heading2" style={styles.title}>Add Exercises</AppText>
      </View>

      {/* Tabs */}
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer} contentContainerStyle={styles.tabsContent}>
          {draft.workoutGroups.map((group) => {
            const isActive = group.id === activeGroupId;
            const hasExercises = group.exercises.length > 0;
            return (
              <TouchableOpacity
                key={group.id}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => setActiveGroupId(group.id)}
                accessibilityRole="button"
                accessibilityLabel={`Select group ${group.label}`}
                accessibilityState={{ selected: isActive }}
              >
                <AppText style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {group.label}
                </AppText>
                {hasExercises && (
                  <View style={styles.badge}>
                    <AppText style={styles.badgeText}>{group.exercises.length}</AppText>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={20} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search exercises..."
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          accessibilityLabel="Search exercises"
        />
      </View>

      {/* Selected Preview */}
      {activeGroup && activeGroup.exercises.length > 0 && (
         <View style={styles.selectedPreview}>
             <AppText variant="bodyLg" style={{marginBottom: 8, fontSize: 14}}>Selected ({activeGroup.exercises.length})</AppText>
             <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                 {activeGroup.exercises.map(ex => (
                     <View key={ex.id} style={styles.selectedChip}>
                         <AppText style={styles.selectedChipText}>{ex.name}</AppText>
                         <TouchableOpacity 
                           onPress={() => toggleExercise(activeGroupId, ex)} 
                           style={styles.removeChip}
                           accessibilityRole="button"
                           accessibilityLabel={`Remove ${ex.name} from selection`}
                         >
                             <MaterialCommunityIcons name="close" size={14} color={Colors.surfaceAlt} />
                         </TouchableOpacity>
                     </View>
                 ))}
             </ScrollView>
         </View>
      )}

      {/* Exercise List */}
      <View style={{ flex: 1, minHeight: 200 }}>
        <FlashList
          data={filteredExercises}
          keyExtractor={(item) => item.id}
          renderItem={renderExerciseItem}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          // @ts-ignore
          estimatedItemSize={72}
        />
      </View>

      {/* Bottom Bar */}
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
          style={styles.nextButton} 
          onPress={onNext}
          accessibilityRole="button"
          accessibilityLabel="Finish setup"
        >
          <AppText style={styles.nextText}>Finish Setup →</AppText>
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
  header: {
      paddingHorizontal: 24,
      paddingTop: 8,
      paddingBottom: 16,
  },
  title: {
    color: Colors.textPrimary,
  },
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabsContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tabActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: Colors.primary,
  },
  badge: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: Colors.background,
    fontSize: 10,
    fontWeight: 'bold',
  },
  searchContainer: {
    margin: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    color: Colors.textPrimary,
    fontSize: 16,
  },
  selectedPreview: {
      paddingHorizontal: 16,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
  },
  selectedChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.primary,
      borderRadius: 16,
      paddingVertical: 6,
      paddingHorizontal: 12,
      marginRight: 8,
  },
  selectedChipText: {
      color: Colors.background,
      fontSize: 12,
      fontWeight: '600',
      marginRight: 4,
  },
  removeChip: {
      backgroundColor: 'rgba(0,0,0,0.2)',
      borderRadius: 10,
      padding: 2,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  exerciseItemSelected: {
    backgroundColor: `${Colors.primary}05`,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  exerciseMeta: {
    fontSize: 12,
    color: Colors.textMuted,
    textTransform: 'capitalize',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  checkboxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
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
  nextText: {
    color: Colors.background,
    fontWeight: '700',
  },
});
