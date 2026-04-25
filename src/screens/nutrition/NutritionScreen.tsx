import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { Colors } from '../../constants/colors';
import { DateSelector } from '../../components/nutrition/DateSelector';
import { CalorieDonutChart } from '../../components/nutrition/CalorieDonutChart';
import { MacroProgressBar } from '../../components/nutrition/MacroProgressBar';
import { MealSection } from '../../components/nutrition/MealSection';

export const NutritionScreen = () => {
  const navigation = useNavigation<any>();
  const { dailyLog, selectedDate } = useSelector((state: RootState) => state.nutrition);

  const handleLogMeal = (mealType?: string) => {
    navigation.navigate('LogMeal', { defaultMeal: mealType });
  };

  const todayCalories = dailyLog?.totalCalories || 0;
  const goalCalories = dailyLog?.goalCalories || 2500;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Content */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome Back, User</Text>
        </View>

        <DateSelector date={selectedDate} />

        {/* Caloric Intake Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>CALORIC INTAKE</Text>
          </View>

          <View style={styles.summaryContentRow}>
            <View style={styles.donutContainer}>
              <CalorieDonutChart consumed={todayCalories} goal={goalCalories} />
            </View>

            <View style={styles.macrosContainer}>
              <MacroProgressBar
                label="PROTEIN"
                consumed={dailyLog?.proteinG || 0}
                goal={200}
                color={Colors.tertiary}
                statusLabel="High"

              />
              <MacroProgressBar
                label="CARBS"
                consumed={dailyLog?.carbsG || 0}
                goal={250}
                color={Colors.primary}
                statusLabel="Moderate"
              />
              <MacroProgressBar
                label="FAT"
                consumed={dailyLog?.fatG || 0}
                goal={70}
                color={Colors.secondary || Colors.warning}
                statusLabel="Low"
              />
            </View>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity style={styles.logButton} onPress={() => handleLogMeal()}>
          <Text style={styles.logButtonText}>+ LOG YOUR MEAL</Text>
        </TouchableOpacity>

        {/* Meal Log List */}
        <Text style={styles.sectionTitle}>Meal Log</Text>
        {dailyLog?.meals.map(meal => (
          <MealSection
            key={meal.id}
            meal={meal}
            onAddPress={() => handleLogMeal(meal.type)}
          />
        ))}

        <TouchableOpacity
          style={styles.managePlanButton}
          onPress={() => navigation.navigate('DietPlan')}
        >
          <Text style={styles.managePlanText}>Manage Diet Plan</Text>
          <Text style={styles.managePlanIcon}>→</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  greeting: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    marginVertical: 16,
  },
  summaryHeader: {
    marginBottom: 16,
  },
  summaryTitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  summaryContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 32,
  },
  donutContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  macrosContainer: {
    flex: 1,
    gap: 16,
  },
  logButton: {
    backgroundColor: 'transparent',
    borderColor: Colors.primary,
    borderWidth: 1,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 24,
  },
  logButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  managePlanButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 8,
    marginTop: 12,
  },
  managePlanText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  managePlanIcon: {
    color: Colors.textSecondary,
    fontSize: 20,
  },
});
