import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface MacroProgressBarProps {
  label: 'PROTEIN' | 'CARBS' | 'FAT';
  consumed: number;
  goal: number;
  color: string;
  statusLabel: string;
}

export const MacroProgressBar = ({ label, consumed, goal, color, statusLabel }: MacroProgressBarProps) => {
  const percentage = Math.min((consumed / (goal || 1)) * 100, 100);

  let appliedColor = color;
  if (percentage < 50) appliedColor = Colors.warning;
  if (percentage >= 100) appliedColor = Colors.success;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.labelGroup}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={styles.label}>{label}</Text>
        </View>
        <Text style={styles.valueGroup}>
          <Text style={styles.consumed}>{consumed}g </Text>
          <Text style={styles.goal}>/ {goal}g</Text>
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percentage}%`, backgroundColor: appliedColor }]} />
      </View>
      {/* statusLabel normally goes outside in design, or inside here, let's omit if parent handles or add below */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    gap: 6,
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  labelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },
  valueGroup: {
    fontSize: 14,
  },
  consumed: {
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  goal: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  track: {
    height: 6,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});
