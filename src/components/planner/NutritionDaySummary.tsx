import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from '../common/AppText';
import { Colors } from '../../constants/colors';
import { DayNutritionSummary } from '../../types/planner.types';

interface NutritionDaySummaryProps {
  nutrition: DayNutritionSummary;
}

interface MacroBarProps {
  label: string;
  value: number;
  goal: number;
  color: string;
  unit?: string;
}

const MacroBar: React.FC<MacroBarProps> = ({ label, value, goal, color, unit = 'g' }) => {
  const pct = Math.min(value / goal, 1);
  return (
    <View style={macroStyles.container}>
      <View style={macroStyles.labelRow}>
        <AppText variant="caption" color={Colors.textSecondary}>
          {label}
        </AppText>
        <AppText variant="caption" color={Colors.textSecondary}>
          {value}/{goal}{unit}
        </AppText>
      </View>
      <View style={macroStyles.trackBg}>
        <View
          style={[
            macroStyles.trackFill,
            { width: `${pct * 100}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
};

export const NutritionDaySummary: React.FC<NutritionDaySummaryProps> = ({ nutrition }) => {
  const calPct = Math.min(nutrition.totalCalories / nutrition.goalCalories, 1);
  const remaining = nutrition.goalCalories - nutrition.totalCalories;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <AppText style={styles.iconEmoji}>🍎</AppText>
        </View>
        <View style={styles.headerText}>
          <AppText variant="label" color={Colors.textSecondary}>
            NUTRITION
          </AppText>
          <AppText variant="heading2" color={Colors.textPrimary} style={styles.calText}>
            {nutrition.totalCalories.toLocaleString()} kcal
          </AppText>
        </View>
        <View style={styles.remainingBadge}>
          <AppText
            variant="caption"
            color={remaining >= 0 ? Colors.tertiary : Colors.danger}
            style={styles.remainingText}
          >
            {remaining >= 0 ? `${remaining} left` : `${Math.abs(remaining)} over`}
          </AppText>
        </View>
      </View>

      {/* Calorie progress bar */}
      <View style={styles.calorieBar}>
        <View style={[styles.calorieBarFill, { width: `${calPct * 100}%` }]} />
      </View>

      {/* Macros */}
      <View style={styles.macros}>
        <MacroBar label="Protein" value={nutrition.proteinG} goal={200} color={Colors.tertiary} />
        <MacroBar label="Carbs" value={nutrition.carbsG} goal={250} color={Colors.primary} />
        <MacroBar label="Fat" value={nutrition.fatG} goal={70} color={Colors.secondary} />
      </View>
    </View>
  );
};

const macroStyles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  trackBg: {
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.surfaceAlt,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    borderRadius: 2,
  },
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(74, 225, 118, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconEmoji: {
    fontSize: 20,
  },
  headerText: {
    flex: 1,
  },
  calText: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 2,
  },
  remainingBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(74, 225, 118, 0.08)',
  },
  remainingText: {
    fontSize: 11,
    fontWeight: '600',
  },
  calorieBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.surfaceAlt,
    overflow: 'hidden',
    marginBottom: 16,
  },
  calorieBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  macros: {
    gap: 10,
  },
});
