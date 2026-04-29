import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { AppText } from '../../../../components/common/AppText';
import { Colors } from '../../../../constants/colors';
import { PresetSplit } from '../constants/presetSplits';

interface SplitCardProps {
  split: PresetSplit;
  isSelected: boolean;
  onSelect: () => void;
}

export const SplitCard: React.FC<SplitCardProps> = ({ split, isSelected, onSelect }) => {
  return (
    <TouchableOpacity
      style={[styles.card, isSelected && styles.cardSelected]}
      onPress={onSelect}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`Select ${split.name} split, ${split.daysPerWeek} days per week`}
      accessibilityState={{ selected: isSelected }}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <AppText style={styles.icon}>{split.icon}</AppText>
          <AppText variant="bodyLg" style={styles.title}>{split.name}</AppText>
        </View>
        <View style={[styles.pill, isSelected && styles.pillSelected]}>
          <AppText style={[styles.pillText, isSelected && styles.pillTextSelected]}>
            {split.daysPerWeek} Workouts
          </AppText>
        </View>
      </View>
      <AppText style={styles.description}>{split.shortDescription}</AppText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 20,
  },
  title: {
    color: Colors.textPrimary,
  },
  pill: {
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pillSelected: {
    backgroundColor: Colors.primary,
  },
  pillText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  pillTextSelected: {
    color: Colors.background,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});
