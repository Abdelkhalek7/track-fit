import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { Alert } from '../../utils/alertUtils';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { Colors } from '../../constants/colors';
import { DateSelector } from '../../components/nutrition/DateSelector';
import { CalorieDonutChart } from '../../components/nutrition/CalorieDonutChart';
import { MacroProgressBar } from '../../components/nutrition/MacroProgressBar';
import { MealSection } from '../../components/nutrition/MealSection';
import { NutritionOnboardingFlow } from './NutritionOnboardingFlow';
import { setNutritionOnboardingState, setDailyLog, removeFoodFromMeal } from '../../store/slices/nutritionSlice';
import { DailyNutrition, Meal } from '../../types/nutrition.types';

import { useAuth } from '../../hooks/useAuth';
import { onboardingService } from '../../services/onboarding.service';
import { mealsService } from '../../services/meals.service';
import { todayString, formatDateLabel } from '../../utils/dateUtils';

const NUTRITION_CONFIG_KEY = '@fit_app/user_nutrition';

const mapServerLogToDailyNutrition = (serverData: any, goalCalories: number): DailyNutrition => {
  const groupedMealsMap: Record<string, Meal> = {
    breakfast: { id: 'breakfast', type: 'Breakfast', time: 'Morning', items: [] },
    lunch: { id: 'lunch', type: 'Lunch', time: 'Midday', items: [] },
    dinner: { id: 'dinner', type: 'Dinner', time: 'Evening', items: [] },
    snacks: { id: 'snacks', type: 'Snacks', time: 'Anytime', items: [] },
  };

  if (serverData && Array.isArray(serverData.meals)) {
    serverData.meals.forEach((m: any) => {
      const typeKey = (m.mealType || 'breakfast').toLowerCase();
      if (!groupedMealsMap[typeKey]) {
        const prettyName = typeKey.charAt(0).toUpperCase() + typeKey.slice(1);
        groupedMealsMap[typeKey] = {
          id: typeKey,
          type: prettyName,
          time: 'Custom',
          items: []
        };
      }

      const rawId = m._id ? (typeof m._id === 'object' ? (m._id.$oid || m._id.toString()) : m._id) : m.id;

      groupedMealsMap[typeKey].items.push({
        id: rawId,
        name: m.name_en || m.name_ar || 'Unknown Food',
        brand: m.name_ar && m.name_en ? `(${m.name_ar})` : undefined,
        quantity: m.weight || 0,
        unit: 'g',
        calories: m.calories || 0,
        proteinG: m.protein || 0,
        carbsG: m.carbs || 0,
        fatG: m.fat || 0,
        imageUrl: m.image_url || undefined,
      });
    });
  }

  // Retain core ones even if empty, but filter empty custom ones
  const coreIds = ['breakfast', 'lunch', 'dinner', 'snacks'];
  const mealsArray = Object.values(groupedMealsMap).filter(meal =>
    meal.items.length > 0 || coreIds.includes(meal.id)
  );

  return {
    date: serverData?.date || new Date().toISOString().split('T')[0],
    totalCalories: serverData?.totals?.calories || 0,
    goalCalories: goalCalories,
    proteinG: serverData?.totals?.protein || 0,
    carbsG: serverData?.totals?.carbs || 0,
    fatG: serverData?.totals?.fat || 0,
    meals: mealsArray,
  };
};

export const NutritionScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const { token, user } = useAuth();
  const { dailyLog, selectedDate, onboardingComplete, dietPlan, userProfile } = useSelector(
    (state: RootState) => state.nutrition
  );

  const isToday = selectedDate === todayString();

  const [isReady, setIsReady] = useState(false);
  const [loadingMeals, setLoadingMeals] = useState(false);

  // Load nutrition configurations from server or AsyncStorage
  useEffect(() => {
    const loadConfig = async () => {
      let loadedFromServer = false;
      try {
        if (token) {
          const serverConfig = await onboardingService.getNutritionConfig(token);
          if (serverConfig && serverConfig.onboardingComplete) {
            dispatch(
              setNutritionOnboardingState({
                onboardingComplete: true,
                userProfile: serverConfig.userProfile || null,
                dietPlan: serverConfig.dietPlan || null,
              })
            );
            await AsyncStorage.setItem(NUTRITION_CONFIG_KEY, JSON.stringify(serverConfig));
            loadedFromServer = true;
          }
        }
      } catch (err) {
        console.warn('Failed to load nutrition configuration from server, falling back to local storage:', err);
      }

      if (!loadedFromServer) {
        try {
          const raw = await AsyncStorage.getItem(NUTRITION_CONFIG_KEY);
          if (raw) {
            const config = JSON.parse(raw);
            dispatch(
              setNutritionOnboardingState({
                onboardingComplete: config.onboardingComplete || false,
                userProfile: config.userProfile || null,
                dietPlan: config.dietPlan || null,
              })
            );
          }
        } catch (e) {
          console.error('Failed to load local nutrition configuration', e);
        }
      }
      setIsReady(true);
    };
    loadConfig();
  }, [dispatch, token]);

  const fetchMeals = async () => {
    if (!token) return;
    setLoadingMeals(true);
    try {
      const serverLog = await mealsService.fetchMealsForDate(selectedDate, token);
      const goalCalories = dietPlan?.dailyCalorieGoal || 2500;
      const mapped = mapServerLogToDailyNutrition(serverLog, goalCalories);
      dispatch(setDailyLog(mapped));
    } catch (err) {
      console.error('Error fetching meals:', err);
    } finally {
      setLoadingMeals(false);
    }
  };

  // Sync meals from server whenever date or token changes
  useEffect(() => {
    fetchMeals();
  }, [selectedDate, token, dietPlan?.dailyCalorieGoal]);

  const handleLogMeal = (mealType?: string) => {
    navigation.navigate('LogMeal', { defaultMeal: mealType, onLogComplete: fetchMeals });
  };

  const handleDeleteFood = async (mealId: string) => {
    console.log("🚀 ~ handleDeleteFood ~ token:", token)
    if (!isToday || !token) return;

    Alert.alert(
      "Delete Meal Log",
      "Are you sure you want to remove this logged food item?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              // Optimistic update for instant responsiveness and premium feel
              dispatch(removeFoodFromMeal({ foodId: mealId }));
              await mealsService.deleteMeal(mealId, token);
              fetchMeals(); // Keep in sync with server
            } catch (err: any) {
              Alert.alert("Error", err.message || "Failed to remove food log.");
              fetchMeals(); // Resync/rollback in case of error
            }
          }
        }
      ]
    );
  };

  if (!isReady) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  // Gate with onboarding if not complete
  if (!onboardingComplete) {
    return (
      <NutritionOnboardingFlow
        onComplete={() => {
          // Re-trigger/dispatch has already updated Redux state inside the component
        }}
      />
    );
  }

  const todayCalories = dailyLog?.totalCalories || 0;
  const goalCalories = dietPlan?.dailyCalorieGoal || dailyLog?.goalCalories || 2500;
  const goalProtein = dietPlan?.proteinGoal || 200;
  const goalCarbs = dietPlan?.carbsGoal || 250;
  const goalFat = dietPlan?.fatGoal || 70;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header Content */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.profileHeaderButton}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.7}
          >
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitial}>
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.greeting} numberOfLines={1}>
                Welcome Back, {user?.name || 'User'}
              </Text>
              {userProfile && (
                <Text style={styles.subtitle} numberOfLines={1}>
                  Target: {userProfile.goal === 'lose' ? 'Lose Weight (-500 kcal)' : userProfile.goal === 'gain' ? 'Gain Muscle (+350 kcal)' : 'Maintain Weight'}
                </Text>
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => navigation.navigate('DietPlan')}
          >
            <MaterialCommunityIcons name="cog-outline" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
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
                goal={goalProtein}
                color={Colors.tertiary}
                statusLabel={userProfile ? `${userProfile.weight * 2}g Rec.` : 'High'}
              />
              <MacroProgressBar
                label="CARBS"
                consumed={dailyLog?.carbsG || 0}
                goal={goalCarbs}
                color={Colors.primary}
                statusLabel="Moderate"
              />
              <MacroProgressBar
                label="FAT"
                consumed={dailyLog?.fatG || 0}
                goal={goalFat}
                color={Colors.secondary}
                statusLabel="Low"
              />
            </View>

          </View>
        </View>

        {/* Action Buttons */}
        {!isToday ? (
          <View style={styles.readOnlyBanner}>
            <MaterialCommunityIcons name="information" size={20} color={Colors.primary} />
            <Text style={styles.readOnlyText}>
              You are viewing the logs for {formatDateLabel(selectedDate)}. Editing and logging meals are only permitted for today.
            </Text>
          </View>
        ) : (
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity style={[styles.logButton, { flex: 1, marginBottom: 0 }]} onPress={() => handleLogMeal()}>
              <Text style={styles.logButtonText}>+ LOG FOOD</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.customMealButton, { flex: 1 }]}
              onPress={() => navigation.navigate('LogMeal', { defaultMeal: 'Other', onLogComplete: fetchMeals })}
            >
              <Text style={styles.customMealButtonText}>+ CUSTOM MEAL</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Meal Log List */}
        <Text style={styles.sectionTitle}>Meal Log</Text>
        {loadingMeals ? (
          <ActivityIndicator color={Colors.primary} size="large" style={{ marginVertical: 30 }} />
        ) : (
          dailyLog?.meals.map(meal => (
            <MealSection
              key={meal.id}
              meal={meal}
              onAddPress={isToday ? () => handleLogMeal(meal.type) : undefined}
              onDeleteFood={isToday ? handleDeleteFood : undefined}
            />
          ))
        )}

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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    marginBottom: 16,
  },
  profileHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 16,
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1.5,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  greeting: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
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
    gap: 20,
  },
  donutContainer: {
    flex: 1.1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  macrosContainer: {
    flex: 1.2,
    gap: 16,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  logButton: {
    backgroundColor: Colors.primary + '18',
    borderColor: Colors.primary + '44',
    borderWidth: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  logButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  customMealButton: {
    backgroundColor: Colors.secondary + '18',
    borderColor: Colors.secondary + '44',
    borderWidth: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  customMealButtonText: {
    color: Colors.secondary,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  readOnlyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    gap: 12,
  },
  readOnlyText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
    lineHeight: 18,
  },
  managePlanButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  managePlanText: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  managePlanIcon: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
});

