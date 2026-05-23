import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { Alert } from '../../../../utils/alertUtils';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../../components/common/AppText';
import { Colors } from '../../../../constants/colors';
import { useSplitOnboardingStore } from '../store/splitOnboardingStore';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface GroupGenerationScreenProps {
  onNext: () => void;
  onBack: () => void;
}

export const GroupGenerationScreen: React.FC<GroupGenerationScreenProps> = ({ onNext, onBack }) => {
  const { draft, updateGroupLabel, addGroup, removeGroup } = useSplitOnboardingStore();

  const isNextDisabled = draft.workoutGroups.length === 0;

  const handleRemoveGroup = (id: string, label: string) => {
    const group = draft.workoutGroups.find(g => g.id === id);
    if (group && group.exercises.length > 0) {
      Alert.alert(
        'Remove Workout Group?',
        `Removing '${label}' will also remove the ${group.exercises.length} exercise(s) assigned to it. Continue?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: () => removeGroup(id) }
        ]
      );
    } else {
      removeGroup(id);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <AppText variant="heading2" style={styles.title}>Workout Groups</AppText>
        <AppText style={styles.subtitle}>
          Below are the templates generated for your split. You can rename, add, or remove them as needed.
        </AppText>

        <View style={styles.list}>
          {draft.workoutGroups.map((group) => (
            <View key={group.id} style={styles.groupRow}>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.labelInput}
                  value={group.label}
                  onChangeText={(text) => updateGroupLabel(group.id, text)}
                  placeholder="Group Name"
                  placeholderTextColor={Colors.textMuted}
                  maxLength={30}
                />
              </View>
              <TouchableOpacity 
                style={styles.deleteButton}
                onPress={() => handleRemoveGroup(group.id, group.label)}
                accessibilityRole="button"
                accessibilityLabel={`Remove workout group ${group.label}`}
              >
                <MaterialCommunityIcons name="trash-can-outline" size={24} color={Colors.danger} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
        
        <TouchableOpacity 
          style={styles.addGroupBtn} 
          onPress={addGroup}
          accessibilityRole="button"
          accessibilityLabel="Add another workout group"
        >
          <MaterialCommunityIcons name="plus" size={20} color={Colors.primary} />
          <AppText style={{color: Colors.primary}}>Add Workout Group</AppText>
        </TouchableOpacity>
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
  list: {
    gap: 12,
    marginBottom: 24,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  labelInput: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addGroupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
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
