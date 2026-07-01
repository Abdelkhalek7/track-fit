import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { AppText } from '../../components/common/AppText';
import { AppButton } from '../../components/common/AppButton';
import { completeOnboarding } from '../../store/slices/nutritionSlice';
import { NutritionUserProfile, DietPlan } from '../../types/nutrition.types';
import { useAuth } from '../../hooks/useAuth';
import { onboardingService } from '../../services/onboarding.service';

const NUTRITION_CONFIG_KEY = '@fit_app/user_nutrition';

interface OnboardingFlowProps {
  onComplete: () => void;
}

export const NutritionOnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const dispatch = useDispatch();
  const { token } = useAuth();
  const [step, setStep] = useState(0);

  // --- Profile States ---
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState<string>('25');
  const [height, setHeight] = useState<string>('175');
  const [weight, setWeight] = useState<string>('75');

  // --- BMR Calculations ---
  const [isManualBmr, setIsManualBmr] = useState(false);
  const [customBmr, setCustomBmr] = useState<string>('1700');
  const [bmr, setBmr] = useState<number>(1700);

  // --- TDEE / Activity States ---
  type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extra_active';
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderately_active');
  const [tdee, setTdee] = useState<number>(2500);

  // --- Goal & Targets ---
  type GoalType = 'lose' | 'maintain' | 'gain';
  const [goal, setGoal] = useState<GoalType>('maintain');
  const [calorieGoal, setCalorieGoal] = useState<number>(2500);
  const [isCustomCalories, setIsCustomCalories] = useState(false);
  const [customCalorieGoal, setCustomCalorieGoal] = useState<string>('2500');

  // --- Macros ---
  const [proteinGoal, setProteinGoal] = useState<number>(150);
  const [fatGoal, setFatGoal] = useState<number>(70);
  const [carbsGoal, setCarbsGoal] = useState<number>(250);

  const [isSaving, setIsSaving] = useState(false);

  // Mifflin-St Jeor BMR calculator
  const calculateBmr = () => {
    const w = parseFloat(weight) || 70;
    const h = parseFloat(height) || 170;
    const a = parseFloat(age) || 25;

    if (gender === 'male') {
      return Math.round(10 * w + 6.25 * h - 5 * a + 5);
    } else {
      return Math.round(10 * w + 6.25 * h - 5 * a - 161);
    }
  };

  // Activity level multipliers
  const getActivityMultiplier = (level: ActivityLevel) => {
    switch (level) {
      case 'sedentary': return 1.2;
      case 'lightly_active': return 1.375;
      case 'moderately_active': return 1.55;
      case 'very_active': return 1.725;
      case 'extra_active': return 1.9;
      default: return 1.55;
    }
  };

  // Update BMR when gender, age, weight, or height changes
  useEffect(() => {
    if (!isManualBmr) {
      const calculated = calculateBmr();
      setBmr(calculated);
    } else {
      setBmr(parseInt(customBmr) || 1500);
    }
  }, [gender, age, height, weight, isManualBmr, customBmr]);

  // Update TDEE when BMR or activityLevel changes
  useEffect(() => {
    const multiplier = getActivityMultiplier(activityLevel);
    setTdee(Math.round(bmr * multiplier));
  }, [bmr, activityLevel]);

  // Update Calorie target based on goal or manual input
  useEffect(() => {
    if (isCustomCalories) {
      setCalorieGoal(parseInt(customCalorieGoal) || 2000);
    } else {
      let calculatedCal = tdee;
      if (goal === 'lose') {
        calculatedCal = Math.max(1200, tdee - 500);
      } else if (goal === 'gain') {
        calculatedCal = tdee + 350;
      }
      setCalorieGoal(calculatedCal);
      setCustomCalorieGoal(calculatedCal.toString());
    }
  }, [tdee, goal, isCustomCalories, customCalorieGoal]);

  // Calculate standard macro splits based on weight & calorie target
  useEffect(() => {
    const w = parseFloat(weight) || 70;
    // 1. Protein: 2.0g per kg of bodyweight
    const proteinG = Math.round(w * 2.0);
    const proteinCal = proteinG * 4;

    // 2. Fats: ~25% of total calorie goal
    const fatCal = calorieGoal * 0.25;
    const fatG = Math.round(fatCal / 9);

    // 3. Carbs: remainder of calories
    const carbCal = Math.max(0, calorieGoal - proteinCal - (fatG * 9));
    const carbsG = Math.round(carbCal / 4);

    setProteinGoal(proteinG);
    setFatGoal(fatG);
    setCarbsGoal(carbsG);
  }, [calorieGoal, weight]);

  const handleNext = () => {
    setStep(s => s + 1);
  };

  const handleBack = () => {
    setStep(s => Math.max(0, s - 1));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const userProfile: NutritionUserProfile = {
        gender,
        age: parseInt(age) || 25,
        weight: parseFloat(weight) || 70,
        height: parseFloat(height) || 170,
        activityLevel,
        goal,
        bmr,
        tdee,
      };

      const dietPlan: DietPlan = {
        dailyCalorieGoal: calorieGoal,
        proteinGoal,
        carbsGoal,
        fatGoal,
      };

      const config = {
        onboardingComplete: true,
        userProfile,
        dietPlan,
      };

      // Save locally first for offline-first resilience
      await AsyncStorage.setItem(NUTRITION_CONFIG_KEY, JSON.stringify(config));

      // Synchronize with server if user is logged in
      if (token) {
        try {
          await onboardingService.saveNutritionConfig(token, { userProfile, dietPlan });
        } catch (syncErr) {
          console.warn('Failed to sync nutrition onboarding data to server, saved locally:', syncErr);
        }
      }

      dispatch(completeOnboarding({ userProfile, dietPlan }));
      onComplete();
    } catch (e) {
      console.error('Failed to save nutrition config', e);
    } finally {
      setIsSaving(false);
    }
  };

  // Render Functions for Steps
  const renderIntro = () => (
    <View style={styles.stepContent}>
      <View style={styles.illustrationContainer}>
        <View style={styles.circleBg}>
          <FontAwesome5 name="apple-alt" size={60} color={Colors.primary} />
        </View>
      </View>
      <AppText variant="heading1" align="center" style={styles.title}>
        Fuel Your Performance
      </AppText>
      <AppText variant="bodyLg" color={Colors.textSecondary} align="center" style={styles.subtitle}>
        Let&apos;s build a personalized nutrition and diet plan to help you track your calories, reach your goals, and perform at your best.
      </AppText>
      <View style={styles.benefitContainer}>
        <View style={styles.benefitItem}>
          <Ionicons name="calculator-outline" size={24} color={Colors.primary} style={styles.benefitIcon} />
          <View style={styles.benefitTextCol}>
            <AppText variant="bodyMd" style={{ fontWeight: '600' }}>Custom BMR Calculator</AppText>
            <AppText variant="caption" color={Colors.textSecondary}>Biologically accurate calorie estimates based on Mifflin-St Jeor.</AppText>
          </View>
        </View>
        <View style={styles.benefitItem}>
          <Ionicons name="flame-outline" size={24} color={Colors.tertiary} style={styles.benefitIcon} />
          <View style={styles.benefitTextCol}>
            <AppText variant="bodyMd" style={{ fontWeight: '600' }}>Tailored TDEE Tracker</AppText>
            <AppText variant="caption" color={Colors.textSecondary}>Estimates your active metabolic rate based on weekly workouts.</AppText>
          </View>
        </View>
        <View style={styles.benefitItem}>
          <Ionicons name="pie-chart-outline" size={24} color={Colors.secondary} style={styles.benefitIcon} />
          <View style={styles.benefitTextCol}>
            <AppText variant="bodyMd" style={{ fontWeight: '600' }}>Custom Macro Targets</AppText>
            <AppText variant="caption" color={Colors.textSecondary}>Optimized balance of proteins, fats, and carbs for lean tissue gain or loss.</AppText>
          </View>
        </View>
      </View>
      <AppButton label="Get Started" onPress={handleNext} style={styles.primaryBtn} />
    </View>
  );

  const renderMetrics = () => (
    <View style={styles.stepContent}>
      <AppText variant="heading2" style={styles.stepTitle}>Tell us about yourself</AppText>
      <AppText variant="bodyMd" color={Colors.textSecondary} style={styles.stepDesc}>
        These metrics help us calculate your Basal Metabolic Rate (BMR) accurately.
      </AppText>

      {/* Gender Selection */}
      <AppText variant="bodyMd" style={styles.label}>Biological Sex</AppText>
      <View style={styles.genderRow}>
        <TouchableOpacity
          style={[styles.genderCard, gender === 'male' && styles.genderCardActive]}
          onPress={() => setGender('male')}
        >
          <MaterialCommunityIcons name="gender-male" size={28} color={gender === 'male' ? '#fff' : Colors.textSecondary} />
          <AppText variant="bodyMd" style={[styles.genderText, gender === 'male' && styles.genderTextActive]}>Male</AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.genderCard, gender === 'female' && styles.genderCardActive]}
          onPress={() => setGender('female')}
        >
          <MaterialCommunityIcons name="gender-female" size={28} color={gender === 'female' ? '#fff' : Colors.textSecondary} />
          <AppText variant="bodyMd" style={[styles.genderText, gender === 'female' && styles.genderTextActive]}>Female</AppText>
        </TouchableOpacity>
      </View>

      {/* Numeric Inputs with Steppers */}
      <View style={styles.inputRow}>
        <View style={styles.inputCol}>
          <AppText variant="bodyMd" style={styles.label}>Age (years)</AppText>
          <View style={styles.stepperContainer}>
            <TouchableOpacity onPress={() => setAge(a => Math.max(1, (parseInt(a) || 25) - 1).toString())} style={styles.stepBtn}>
              <Ionicons name="remove" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
            <TextInput
              style={styles.stepperInput}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
            />
            <TouchableOpacity onPress={() => setAge(a => ((parseInt(a) || 25) + 1).toString())} style={styles.stepBtn}>
              <Ionicons name="add" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputCol}>
          <AppText variant="bodyMd" style={styles.label}>Height (cm)</AppText>
          <View style={styles.stepperContainer}>
            <TouchableOpacity onPress={() => setHeight(h => Math.max(50, (parseInt(h) || 170) - 1).toString())} style={styles.stepBtn}>
              <Ionicons name="remove" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
            <TextInput
              style={styles.stepperInput}
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
            />
            <TouchableOpacity onPress={() => setHeight(h => ((parseInt(h) || 170) + 1).toString())} style={styles.stepBtn}>
              <Ionicons name="add" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.inputRow}>
        <View style={[styles.inputCol, { width: '100%' }]}>
          <AppText variant="bodyMd" style={styles.label}>Weight (kg)</AppText>
          <View style={styles.stepperContainer}>
            <TouchableOpacity onPress={() => setWeight(w => Math.max(10, (parseFloat(w) || 70) - 0.5).toString())} style={styles.stepBtn}>
              <Ionicons name="remove" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
            <TextInput
              style={styles.stepperInput}
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
            />
            <TouchableOpacity onPress={() => setWeight(w => ((parseFloat(w) || 70) + 0.5).toString())} style={styles.stepBtn}>
              <Ionicons name="add" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.bottomNav}>
        <AppButton label="Back" onPress={handleBack} variant="ghost" style={styles.halfBtn} />
        <AppButton label="Next" onPress={handleNext} style={styles.halfBtn} />
      </View>
    </View>
  );

  const renderBmrCalculator = () => (
    <View style={styles.stepContent}>
      <AppText variant="heading2" style={styles.stepTitle}>Your Basal Metabolic Rate (BMR)</AppText>
      <AppText variant="bodyMd" color={Colors.textSecondary} style={styles.stepDesc}>
        BMR is the minimum calories your body needs to survive at complete rest.
      </AppText>

      {/* Choice Card Selection */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[styles.toggleBtn, !isManualBmr && styles.toggleBtnActive]}
          onPress={() => setIsManualBmr(false)}
        >
          <AppText variant="caption" color={!isManualBmr ? '#000' : Colors.textPrimary} style={styles.toggleText}>Calculate automatically</AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, isManualBmr && styles.toggleBtnActive]}
          onPress={() => setIsManualBmr(true)}
        >
          <AppText variant="caption" color={isManualBmr ? '#000' : Colors.textPrimary} style={styles.toggleText}>Enter BMR manually</AppText>
        </TouchableOpacity>
      </View>

      {isManualBmr ? (
        <View style={styles.card}>
          <AppText variant="bodyMd" style={styles.label}>Enter your custom BMR (kcal)</AppText>
          <View style={styles.manualBmrInputContainer}>
            <TextInput
              style={styles.manualBmrInput}
              value={customBmr}
              onChangeText={setCustomBmr}
              keyboardType="numeric"
              placeholder="e.g. 1750"
              placeholderTextColor={Colors.textMuted}
            />
            <AppText variant="bodyLg" style={{ fontWeight: '700', color: Colors.primary }}>kcal / day</AppText>
          </View>
        </View>
      ) : (
        <View style={styles.card}>
          <AppText variant="caption" color={Colors.primary} style={styles.mathLabel}>MIFFLIN-ST JEOR FORMULA</AppText>
          <View style={styles.mathRow}>
            <View style={styles.mathCircle}>
              <AppText variant="heading1" style={styles.mathValue}>{bmr}</AppText>
              <AppText variant="caption" color={Colors.textSecondary}>kcal/day</AppText>
            </View>
          </View>
          <View style={styles.mathFormulaDetail}>
            <AppText variant="caption" color={Colors.textSecondary} style={{ textAlign: 'center' }}>
              We calculated this using your weight ({weight}kg), height ({height}cm), and age ({age}yo).
            </AppText>
          </View>
        </View>
      )}

      <View style={styles.bottomNav}>
        <AppButton label="Back" onPress={handleBack} variant="ghost" style={styles.halfBtn} />
        <AppButton label="Next" onPress={handleNext} style={styles.halfBtn} />
      </View>
    </View>
  );

  const renderActivityLevel = () => (
    <View style={styles.stepContent}>
      <AppText variant="heading2" style={styles.stepTitle}>Select your activity level</AppText>
      <AppText variant="bodyMd" color={Colors.textSecondary} style={styles.stepDesc}>
        This computes your TDEE (Total Daily Energy Expenditure) — your total daily maintenance calorie budget.
      </AppText>

      <ScrollView style={styles.levelsScroll} showsVerticalScrollIndicator={false}>
        {[
          { id: 'sedentary', title: 'Sedentary', mul: '1.2x BMR', desc: 'Little to no exercise, desk job' },
          { id: 'lightly_active', title: 'Lightly Active', mul: '1.375x BMR', desc: 'Light workouts/sports 1-3 days/week' },
          { id: 'moderately_active', title: 'Moderately Active', mul: '1.55x BMR', desc: 'Moderate workouts/sports 3-5 days/week' },
          { id: 'very_active', title: 'Very Active', mul: '1.725x BMR', desc: 'Hard workouts/sports 6-7 days/week' },
          { id: 'extra_active', title: 'Extra Active', mul: '1.9x BMR', desc: 'Highly physical job or athlete-level training' },
        ].map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.levelCard, activityLevel === item.id && styles.levelCardActive]}
            onPress={() => setActivityLevel(item.id as ActivityLevel)}
          >
            <View style={styles.levelHeader}>
              <AppText variant="bodyLg" style={[styles.levelTitle, activityLevel === item.id && styles.levelTitleActive]}>
                {item.title}
              </AppText>
              <View style={[styles.mulBadge, activityLevel === item.id && styles.mulBadgeActive]}>
                <AppText variant="caption" color={activityLevel === item.id ? '#000' : Colors.primary} style={{ fontWeight: '700' }}>
                  {item.mul}
                </AppText>
              </View>
            </View>
            <AppText variant="caption" color={Colors.textSecondary} style={styles.levelDesc}>
              {item.desc}
            </AppText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Live Active TDEE Display */}
      <View style={styles.tdeeBox}>
        <Ionicons name="flame" size={20} color={Colors.warning} />
        <AppText variant="bodyLg" style={{ fontWeight: '700', flex: 1, marginLeft: 8 }}>
          Maintenance Budget (TDEE):
        </AppText>
        <AppText variant="bodyLg" color={Colors.warning} style={{ fontWeight: '800' }}>
          {tdee} kcal
        </AppText>
      </View>

      <View style={styles.bottomNav}>
        <AppButton label="Back" onPress={handleBack} variant="ghost" style={styles.halfBtn} />
        <AppButton label="Next" onPress={handleNext} style={styles.halfBtn} />
      </View>
    </View>
  );

  const renderGoalSelection = () => (
    <View style={styles.stepContent}>
      <AppText variant="heading2" style={styles.stepTitle}>Choose your objective</AppText>
      <AppText variant="bodyMd" color={Colors.textSecondary} style={styles.stepDesc}>
        Your nutrition goal adjusts your daily calorie target to achieve healthy results.
      </AppText>

      {/* Goal selection cards */}
      <View style={styles.goalsContainer}>
        <TouchableOpacity
          style={[styles.goalCard, goal === 'lose' && styles.goalCardActive]}
          onPress={() => setGoal('lose')}
        >
          <Ionicons name="trending-down" size={32} color={goal === 'lose' ? '#fff' : Colors.primary} />
          <AppText variant="bodyLg" style={styles.goalTitle}>Lose Weight</AppText>
          <AppText variant="caption" color={Colors.textSecondary} align="center">
            -500 kcal deficit. Promotes body fat reduction while preserving lean mass.
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.goalCard, goal === 'maintain' && styles.goalCardActive]}
          onPress={() => setGoal('maintain')}
        >
          <Ionicons name="stats-chart" size={32} color={goal === 'maintain' ? '#fff' : Colors.primary} />
          <AppText variant="bodyLg" style={styles.goalTitle}>Maintain Weight</AppText>
          <AppText variant="caption" color={Colors.textSecondary} align="center">
            Equal to TDEE. Perfect for body recomposition and steady recovery.
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.goalCard, goal === 'gain' && styles.goalCardActive]}
          onPress={() => setGoal('gain')}
        >
          <Ionicons name="trending-up" size={32} color={goal === 'gain' ? '#fff' : Colors.primary} />
          <AppText variant="bodyLg" style={styles.goalTitle}>Gain Muscle</AppText>
          <AppText variant="caption" color={Colors.textSecondary} align="center">
            +350 kcal surplus. Fuel hypertrophy, strength training, and mass building.
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Daily Calories & Manual Tweak Option */}
      <View style={styles.goalCalBox}>
        <View style={styles.goalCalHeader}>
          <AppText variant="bodyMd" style={{ fontWeight: '700' }}>Your Target Daily Calories</AppText>
          <TouchableOpacity onPress={() => setIsCustomCalories(!isCustomCalories)} style={styles.tweakBtn}>
            <AppText variant="caption" color={Colors.primary} style={{ fontWeight: '600' }}>
              {isCustomCalories ? 'Use calculated' : 'Tweak manually'}
            </AppText>
          </TouchableOpacity>
        </View>

        {isCustomCalories ? (
          <View style={styles.customCalInputRow}>
            <TextInput
              style={styles.customCalInput}
              value={customCalorieGoal}
              onChangeText={setCustomCalorieGoal}
              keyboardType="numeric"
            />
            <AppText variant="bodyLg" style={{ fontWeight: '700', color: Colors.primary }}>kcal / day</AppText>
          </View>
        ) : (
          <View style={styles.calValueDisplayRow}>
            <AppText variant="heading1" color={Colors.primary} style={{ fontWeight: '800' }}>{calorieGoal}</AppText>
            <AppText variant="bodyLg" style={{ marginLeft: 8, fontWeight: '600', color: Colors.textSecondary }}>kcal / day</AppText>
          </View>
        )}
      </View>

      <View style={styles.bottomNav}>
        <AppButton label="Back" onPress={handleBack} variant="ghost" style={styles.halfBtn} />
        <AppButton label="Next" onPress={handleNext} style={styles.halfBtn} />
      </View>
    </View>
  );

  const renderMacroEstimates = () => {
    // Total macro calories to double check percentage logic
    const proteinKcal = proteinGoal * 4;
    const fatKcal = fatGoal * 9;
    const carbsKcal = carbsGoal * 4;
    const totalKcalCalculated = proteinKcal + fatKcal + carbsKcal;

    // Percentages
    const proteinPct = Math.round((proteinKcal / (totalKcalCalculated || 1)) * 100);
    const fatPct = Math.round((fatKcal / (totalKcalCalculated || 1)) * 100);
    const carbsPct = Math.round((carbsKcal / (totalKcalCalculated || 1)) * 100);

    return (
      <View style={styles.stepContent}>
        <AppText variant="heading2" style={styles.stepTitle}>Recommended Macro Targets</AppText>
        <AppText variant="bodyMd" color={Colors.textSecondary} style={styles.stepDesc}>
          We balanced your macros to fit your daily limit of <AppText color={Colors.primary} style={{ fontWeight: '700' }}>{calorieGoal} kcal</AppText>.
        </AppText>

        <View style={styles.macrosPreviewBox}>
          {/* Horizontal multi-color bar */}
          <View style={styles.macroSplitBar}>
            <View style={[styles.barSegment, { flex: proteinPct || 1, backgroundColor: Colors.tertiary }]} />
            <View style={[styles.barSegment, { flex: carbsPct || 1, backgroundColor: Colors.primary }]} />
            <View style={[styles.barSegment, { flex: fatPct || 1, backgroundColor: Colors.secondary }]} />
          </View>

          {/* Macro Breakdown Rows */}
          <View style={styles.macroRow}>
            <View style={[styles.macroDot, { backgroundColor: Colors.tertiary }]} />
            <AppText variant="bodyMd" style={{ fontWeight: '600', flex: 1, marginLeft: 8 }}>Protein (2.0g/kg)</AppText>
            <AppText variant="bodyMd" style={{ fontWeight: '700' }}>{proteinGoal}g</AppText>
            <AppText variant="caption" color={Colors.textSecondary} style={{ width: 50, textAlign: 'right' }}>{proteinPct}%</AppText>
          </View>

          <View style={styles.macroRow}>
            <View style={[styles.macroDot, { backgroundColor: Colors.primary }]} />
            <AppText variant="bodyMd" style={{ fontWeight: '600', flex: 1, marginLeft: 8 }}>Carbohydrates</AppText>
            <AppText variant="bodyMd" style={{ fontWeight: '700' }}>{carbsGoal}g</AppText>
            <AppText variant="caption" color={Colors.textSecondary} style={{ width: 50, textAlign: 'right' }}>{carbsPct}%</AppText>
          </View>

          <View style={styles.macroRow}>
            <View style={[styles.macroDot, { backgroundColor: Colors.secondary }]} />
            <AppText variant="bodyMd" style={{ fontWeight: '600', flex: 1, marginLeft: 8 }}>Dietary Fat (25%)</AppText>
            <AppText variant="bodyMd" style={{ fontWeight: '700' }}>{fatGoal}g</AppText>
            <AppText variant="caption" color={Colors.textSecondary} style={{ width: 50, textAlign: 'right' }}>{fatPct}%</AppText>
          </View>
        </View>

        <View style={styles.card}>
          <AppText variant="caption" color={Colors.textSecondary} style={{ fontStyle: 'italic', textAlign: 'center', lineHeight: 18 }}>
            &quot;A high-protein macro split fuels protein synthesis and recovery, while fats maintain hormone balance, and carbs fuel high-intensity strength training.&quot;
          </AppText>
        </View>

        <View style={styles.bottomNav}>
          <AppButton label="Back" onPress={handleBack} variant="ghost" style={styles.halfBtn} />
          <AppButton label="Next" onPress={handleNext} style={styles.halfBtn} />
        </View>
      </View>
    );
  };  const renderSummary = () => (
    <View style={styles.stepContent}>
      <AppText variant="heading2" style={styles.stepTitle}>Review & Confirm</AppText>
      <AppText variant="bodyMd" color={Colors.textSecondary} style={styles.stepDesc}>
        Confirm your profile metrics and customized goals below to activate your plan.
      </AppText>
      <View style={styles.summaryBox}>
        {/* Metric badges */}
        <View style={styles.summaryGrid}>
          <View style={styles.summaryGridItem}>
            <AppText variant="caption" color={Colors.textSecondary}>Sex</AppText>
            <AppText variant="bodyLg" style={styles.summaryGridValue}>{gender.toUpperCase()}</AppText>
          </View>
          <View style={styles.summaryGridItem}>
            <AppText variant="caption" color={Colors.textSecondary}>Age</AppText>
            <AppText variant="bodyLg" style={styles.summaryGridValue}>{age} yo</AppText>
          </View>
          <View style={styles.summaryGridItem}>
            <AppText variant="caption" color={Colors.textSecondary}>Height</AppText>
            <AppText variant="bodyLg" style={styles.summaryGridValue}>{height} cm</AppText>
          </View>
          <View style={styles.summaryGridItem}>
            <AppText variant="caption" color={Colors.textSecondary}>Weight</AppText>
            <AppText variant="bodyLg" style={styles.summaryGridValue}>{weight} kg</AppText>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Calculated summaries */}
        <View style={styles.summaryTextRow}>
          <AppText variant="bodyMd" color={Colors.textSecondary}>Basal Metabolic Rate (BMR):</AppText>
          <AppText variant="bodyMd" style={{ fontWeight: '700' }}>{bmr} kcal</AppText>
        </View>
        <View style={styles.summaryTextRow}>
          <AppText variant="bodyMd" color={Colors.textSecondary}>Maintenance Budget (TDEE):</AppText>
          <AppText variant="bodyMd" style={{ fontWeight: '700' }}>{tdee} kcal</AppText>
        </View>
        <View style={styles.summaryTextRow}>
          <AppText variant="bodyMd" color={Colors.textSecondary}>Objective / Goal:</AppText>
          <AppText variant="bodyMd" color={Colors.primary} style={{ fontWeight: '700' }}>
            {goal === 'lose' ? 'Lose Weight (-500 kcal)' : goal === 'gain' ? 'Gain Muscle (+350 kcal)' : 'Maintain Weight'}
          </AppText>
        </View>

        <View style={styles.divider} />

        {/* Highlighting calorie target */}
        <View style={styles.finalCalorieRow}>
          <View>
            <AppText variant="bodyLg" style={{ fontWeight: '700' }}>Daily Calorie Goal</AppText>
            <AppText variant="caption" color={Colors.textSecondary}>Calculated target intake</AppText>
          </View>
          <AppText variant="heading1" color={Colors.primary} style={{ fontWeight: '800' }}>{calorieGoal} kcal</AppText>
        </View>

        <View style={styles.summaryMacroBox}>
          <View style={styles.summaryMacroItem}>
            <AppText variant="caption" color={Colors.tertiary} style={{ fontWeight: '700' }}>PROTEIN</AppText>
            <AppText variant="bodyLg" style={{ fontWeight: '700' }}>{proteinGoal}g</AppText>
          </View>
          <View style={styles.summaryMacroItem}>
            <AppText variant="caption" color={Colors.primary} style={{ fontWeight: '700' }}>CARBS</AppText>
            <AppText variant="bodyLg" style={{ fontWeight: '700' }}>{carbsGoal}g</AppText>
          </View>
          <View style={styles.summaryMacroItem}>
            <AppText variant="caption" color={Colors.secondary} style={{ fontWeight: '700' }}>FAT</AppText>
            <AppText variant="bodyLg" style={{ fontWeight: '700' }}>{fatGoal}g</AppText>
          </View>
        </View>
      </View>

      <View style={styles.bottomNav}>
        <AppButton label="Back" onPress={handleBack} variant="ghost" style={styles.halfBtn} />
        {isSaving ? (
          <View style={[styles.halfBtn, styles.loadingBtn]}>
            <ActivityIndicator color={Colors.primary} />
          </View>
        ) : (
          <AppButton label="Start My Journey" onPress={handleSave} style={styles.halfBtn} />
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardContainer}
      >
        {/* Step Progress Dots */}
        {step > 0 && (
          <View style={styles.progressDotsContainer}>
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <View
                key={num}
                style={[
                  styles.dot,
                  step === num && styles.dotActive,
                  step > num && styles.dotDone,
                ]}
              />
            ))}
          </View>
        )}

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {step === 0 && renderIntro()}
          {step === 1 && renderMetrics()}
          {step === 2 && renderBmrCalculator()}
          {step === 3 && renderActivityLevel()}
          {step === 4 && renderGoalSelection()}
          {step === 5 && renderMacroEstimates()}
          {step === 6 && renderSummary()}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
    flexGrow: 1,
  },
  stepContent: {
    flex: 1,
    justifyContent: 'center',
  },
  progressDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    backgroundColor: Colors.primary,
    width: 24,
  },
  dotDone: {
    backgroundColor: Colors.tertiary,
  },

  // Step 0 Intro styles
  illustrationContainer: {
    alignItems: 'center',
    marginVertical: 32,
  },
  circleBg: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary + '11',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary + '22',
  },
  title: {
    fontWeight: '800',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginBottom: 32,
    lineHeight: 24,
  },
  benefitContainer: {
    gap: 20,
    marginBottom: 40,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  benefitIcon: {
    marginRight: 14,
    marginTop: 2,
  },
  benefitTextCol: {
    flex: 1,
    gap: 4,
  },
  primaryBtn: {
    width: '100%',
  },

  // General Step styles
  stepTitle: {
    fontWeight: '800',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  stepDesc: {
    marginBottom: 24,
    lineHeight: 20,
  },
  label: {
    fontWeight: '600',
    marginBottom: 8,
    color: Colors.textSecondary,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    gap: 12,
  },
  halfBtn: {
    flex: 1,
  },
  loadingBtn: {
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 12,
  },

  // Step 1 Metrics styles
  genderRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  genderCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  genderCardActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  genderText: {
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  genderTextActive: {
    color: '#fff',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  inputCol: {
    flex: 1,
  },
  stepperContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    overflow: 'hidden',
  },
  stepBtn: {
    width: 48,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
  },
  stepperInput: {
    flex: 1,
    color: Colors.textPrimary,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    height: '100%',
  },

  // Step 2 BMR Calculator styles
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 9,
  },
  toggleBtnActive: {
    backgroundColor: Colors.primary,
  },
  toggleText: {
    fontWeight: '700',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    marginVertical: 10,
  },
  mathLabel: {
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 16,
  },
  mathRow: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  mathCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.primary + '11',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.primary + '33',
    gap: 4,
  },
  mathValue: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.primary,
  },
  mathFormulaDetail: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 16,
  },
  manualBmrInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
    paddingVertical: 8,
    marginTop: 10,
  },
  manualBmrInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
  },

  // Step 3 Activity level styles
  levelsScroll: {
    maxHeight: 280,
    marginBottom: 16,
  },
  levelCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  levelCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '0B',
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  levelTitle: {
    fontWeight: '700',
  },
  levelTitleActive: {
    color: Colors.primary,
  },
  mulBadge: {
    backgroundColor: Colors.primary + '18',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  mulBadgeActive: {
    backgroundColor: Colors.primary,
  },
  levelDesc: {
    fontSize: 12,
  },
  tdeeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 8,
  },

  // Step 4 Goals styles
  goalsContainer: {
    flexDirection: 'column',
    gap: 12,
    marginBottom: 20,
  },
  goalCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  goalCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '0A',
  },
  goalTitle: {
    fontWeight: '700',
  },
  goalCalBox: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
  },
  goalCalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tweakBtn: {
    padding: 4,
  },
  customCalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.primary,
    paddingVertical: 4,
  },
  customCalInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '700',
  },
  calValueDisplayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },

  // Step 5 Macro Estimator styles
  macrosPreviewBox: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    marginBottom: 20,
  },
  macroSplitBar: {
    height: 12,
    borderRadius: 6,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 24,
  },
  barSegment: {
    height: '100%',
  },
  macroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  macroDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  // Step 6 Summary styles
  summaryBox: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    marginBottom: 10,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  summaryGridItem: {
    flex: 1,
    backgroundColor: Colors.surfaceAlt,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    gap: 4,
  },
  summaryGridValue: {
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  summaryTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  finalCalorieRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryMacroBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryMacroItem: {
    flex: 1,
    backgroundColor: Colors.surfaceAlt,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
});

export default NutritionOnboardingFlow;
