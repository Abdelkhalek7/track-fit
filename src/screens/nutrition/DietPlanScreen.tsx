import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Alert } from '../../utils/alertUtils';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { Colors } from '../../constants/colors';
import { AppText } from '../../components/common/AppText';
import { AppButton } from '../../components/common/AppButton';
import { updateDietPlan, resetOnboarding, completeOnboarding } from '../../store/slices/nutritionSlice';
import { DietPlan, NutritionUserProfile } from '../../types/nutrition.types';
import { useAuth } from '../../hooks/useAuth';
import { onboardingService } from '../../services/onboarding.service';

const NUTRITION_CONFIG_KEY = '@fit_app/user_nutrition';

export const DietPlanScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { token } = useAuth();
  const { dietPlan, userProfile } = useSelector((state: RootState) => state.nutrition);

  // --- Target States ---
  const [calories, setCalories] = useState<string>('2500');
  const [protein, setProtein] = useState<string>('200');
  const [carbs, setCarbs] = useState<string>('250');
  const [fat, setFat] = useState<string>('70');

  // --- Profile Edit States ---
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [editWeight, setEditWeight] = useState<string>('70');
  const [editHeight, setEditHeight] = useState<string>('170');
  const [editAge, setEditAge] = useState<string>('25');
  const [editGender, setEditGender] = useState<'male' | 'female'>('male');
  type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extra_active';
  const [editActivity, setEditActivity] = useState<ActivityLevel>('moderately_active');
  const [editGoal, setEditGoal] = useState<'lose' | 'maintain' | 'gain'>('maintain');

  // Load state on mount
  useEffect(() => {
    if (dietPlan) {
      setCalories(dietPlan.dailyCalorieGoal.toString());
      setProtein(dietPlan.proteinGoal.toString());
      setCarbs(dietPlan.carbsGoal.toString());
      setFat(dietPlan.fatGoal.toString());
    }
    if (userProfile) {
      setEditWeight(userProfile.weight.toString());
      setEditHeight(userProfile.height.toString());
      setEditAge(userProfile.age.toString());
      setEditGender(userProfile.gender);
      setEditActivity(userProfile.activityLevel);
      setEditGoal(userProfile.goal);
    }
  }, [dietPlan, userProfile]);

  // Mifflin-St Jeor Formula
  const calculateBmrVal = () => {
    const w = parseFloat(editWeight) || 70;
    const h = parseFloat(editHeight) || 170;
    const a = parseFloat(editAge) || 25;
    if (editGender === 'male') {
      return Math.round(10 * w + 6.25 * h - 5 * a + 5);
    } else {
      return Math.round(10 * w + 6.25 * h - 5 * a - 161);
    }
  };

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

  const handleApplyCalculated = () => {
    const b = calculateBmrVal();
    const mult = getActivityMultiplier(editActivity);
    const t = Math.round(b * mult);

    let targetCal = t;
    if (editGoal === 'lose') {
      targetCal = Math.max(1200, t - 500);
    } else if (editGoal === 'gain') {
      targetCal = t + 350;
    }

    const w = parseFloat(editWeight) || 70;
    const pG = Math.round(w * 2.0);
    const pCal = pG * 4;
    const fCal = targetCal * 0.25;
    const fG = Math.round(fCal / 9);
    const cCal = Math.max(0, targetCal - pCal - (fG * 9));
    const cG = Math.round(cCal / 4);

    setCalories(targetCal.toString());
    setProtein(pG.toString());
    setCarbs(cG.toString());
    setFat(fG.toString());
    setShowProfileEditor(false);

    Alert.alert(
      'Targets Computed!',
      `Automatically updated goals based on your metrics:\nCalories: ${targetCal} kcal\nProtein: ${pG}g\nCarbs: ${cG}g\nFat: ${fG}g`
    );
  };

  const handleSave = async () => {
    const calVal = parseInt(calories) || 2000;
    const pVal = parseInt(protein) || 150;
    const cVal = parseInt(carbs) || 200;
    const fVal = parseInt(fat) || 60;

    const b = calculateBmrVal();
    const mult = getActivityMultiplier(editActivity);
    const t = Math.round(b * mult);

    const updatedProfile: NutritionUserProfile = {
      gender: editGender,
      age: parseInt(editAge) || 25,
      weight: parseFloat(editWeight) || 70,
      height: parseFloat(editHeight) || 170,
      activityLevel: editActivity,
      goal: editGoal,
      bmr: b,
      tdee: t,
    };

    const updatedPlan: DietPlan = {
      dailyCalorieGoal: calVal,
      proteinGoal: pVal,
      carbsGoal: cVal,
      fatGoal: fVal,
    };

    try {
      const config = {
        onboardingComplete: true,
        userProfile: updatedProfile,
        dietPlan: updatedPlan,
      };

      await AsyncStorage.setItem(NUTRITION_CONFIG_KEY, JSON.stringify(config));
      if (token) {
        try {
          await onboardingService.saveNutritionConfig(token, config);
        } catch (serverErr) {
          console.warn('Failed to save nutrition config to server, saved locally:', serverErr);
        }
      }
      // Dispatch update to Redux
      dispatch(completeOnboarding({ userProfile: updatedProfile, dietPlan: updatedPlan }));

      Alert.alert('Plan Saved', 'Your target daily calorie and macro goals have been saved successfully.');
      navigation.goBack();
    } catch (e) {
      console.error('Failed to save diet plan', e);
      Alert.alert('Error', 'Failed to save diet plan. Please try again.');
    }
  };

  const handleResetSetup = () => {
    Alert.alert(
      'Reset Nutrition Plan?',
      'Are you sure you want to clear your current goals and restart the onboarding setup?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(NUTRITION_CONFIG_KEY);
              dispatch(resetOnboarding());
              navigation.goBack();
            } catch (e) {
              console.error(e);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardContainer}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.primary} />
            <Text style={styles.backText}>Manage Diet Plan</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Target inputs card */}
          <Text style={styles.sectionTitle}>DAILY BUDGET TARGETS</Text>
          <View style={styles.targetsCard}>
            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <Ionicons name="flame" size={18} color={Colors.primary} />
                <Text style={styles.label}>Daily Calorie Goal</Text>
              </View>
              <View style={styles.inputValueRow}>
                <TextInput
                  style={styles.input}
                  value={calories}
                  onChangeText={setCalories}
                  keyboardType="numeric"
                />
                <Text style={styles.unit}>kcal</Text>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <FontAwesome5 name="fish" size={16} color={Colors.tertiary} />
                <Text style={styles.label}>Protein Goal</Text>
              </View>
              <View style={styles.inputValueRow}>
                <TextInput
                  style={styles.input}
                  value={protein}
                  onChangeText={setProtein}
                  keyboardType="numeric"
                />
                <Text style={styles.unit}>g</Text>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <FontAwesome5 name="bread-slice" size={16} color={Colors.primary} />
                <Text style={styles.label}>Carbs Goal</Text>
              </View>
              <View style={styles.inputValueRow}>
                <TextInput
                  style={styles.input}
                  value={carbs}
                  onChangeText={setCarbs}
                  keyboardType="numeric"
                />
                <Text style={styles.unit}>g</Text>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <FontAwesome5 name="cheese" size={16} color={Colors.secondary} />
                <Text style={styles.label}>Fat Goal</Text>
              </View>
              <View style={styles.inputValueRow}>
                <TextInput
                  style={styles.input}
                  value={fat}
                  onChangeText={setFat}
                  keyboardType="numeric"
                />
                <Text style={styles.unit}>g</Text>
              </View>
            </View>
          </View>

          {/* Active Profile Info / Recalculator Toggle */}
          <Text style={styles.sectionTitle}>METRIC & BMR CALCULATOR</Text>
          {userProfile && !showProfileEditor ? (
            <View style={styles.profileCard}>
              <View style={styles.profileSummaryHeader}>
                <View>
                  <AppText variant="bodyLg" style={{ fontWeight: '700' }}>Active Biological Profile</AppText>
                  <AppText variant="caption" color={Colors.textSecondary}>Used to estimate calorie expenditure</AppText>
                </View>
                <TouchableOpacity
                  onPress={() => setShowProfileEditor(true)}
                  style={styles.editProfileBtn}
                >
                  <AppText variant="caption" color={Colors.primary} style={{ fontWeight: '600' }}>Edit & Compute</AppText>
                </TouchableOpacity>
              </View>

              <View style={styles.profileGrid}>
                <View style={styles.profileGridItem}>
                  <Text style={styles.gridLabel}>Weight</Text>
                  <Text style={styles.gridValue}>{editWeight} kg</Text>
                </View>
                <View style={styles.profileGridItem}>
                  <Text style={styles.gridLabel}>Height</Text>
                  <Text style={styles.gridValue}>{editHeight} cm</Text>
                </View>
                <View style={styles.profileGridItem}>
                  <Text style={styles.gridLabel}>Age</Text>
                  <Text style={styles.gridValue}>{editAge} yo</Text>
                </View>
                <View style={styles.profileGridItem}>
                  <Text style={styles.gridLabel}>Sex</Text>
                  <Text style={styles.gridValue}>{editGender.toUpperCase()}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.expenditureRow}>
                <View style={styles.expenditureCol}>
                  <Text style={styles.expLabel}>Basal Rate (BMR)</Text>
                  <Text style={styles.expVal}>{userProfile.bmr} kcal</Text>
                </View>
                <View style={styles.verticalDivider} />
                <View style={styles.expenditureCol}>
                  <Text style={styles.expLabel}>Maintenance (TDEE)</Text>
                  <Text style={styles.expVal}>{userProfile.tdee} kcal</Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.profileCard}>
              <View style={styles.profileSummaryHeader}>
                <View>
                  <AppText variant="bodyLg" style={{ fontWeight: '700' }}>BMR & TDEE Calculator</AppText>
                  <AppText variant="caption" color={Colors.textSecondary}>Tweak values below to recalculate</AppText>
                </View>
                {userProfile && (
                  <TouchableOpacity
                    onPress={() => setShowProfileEditor(false)}
                    style={styles.editProfileBtn}
                  >
                    <AppText variant="caption" color={Colors.textSecondary} style={{ fontWeight: '600' }}>Cancel</AppText>
                  </TouchableOpacity>
                )}
              </View>

              {/* Gender selector */}
              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Sex</Text>
                  <View style={styles.genderSelectRow}>
                    <TouchableOpacity
                      style={[styles.genderBtn, editGender === 'male' && styles.genderBtnActive]}
                      onPress={() => setEditGender('male')}
                    >
                      <Text style={[styles.genderBtnText, editGender === 'male' && styles.genderBtnTextActive]}>Male</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.genderBtn, editGender === 'female' && styles.genderBtnActive]}
                      onPress={() => setEditGender('female')}
                    >
                      <Text style={[styles.genderBtnText, editGender === 'female' && styles.genderBtnTextActive]}>Female</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Metric inputs */}
              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Weight (kg)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editWeight}
                    onChangeText={setEditWeight}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Height (cm)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editHeight}
                    onChangeText={setEditHeight}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Age (yrs)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editAge}
                    onChangeText={setEditAge}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Activity Level Selector */}
              <View style={styles.formRow}>
                <View style={[styles.formCol, { width: '100%' }]}>
                  <Text style={styles.formLabel}>Activity Level</Text>
                  <View style={styles.pickerReplacement}>
                    {[
                      { id: 'sedentary', label: 'Sedentary (desk job)' },
                      { id: 'lightly_active', label: 'Lightly Active (1-3 d/wk)' },
                      { id: 'moderately_active', label: 'Moderately Active (3-5 d/wk)' },
                      { id: 'very_active', label: 'Very Active (6-7 d/wk)' },
                      { id: 'extra_active', label: 'Extra Active (athlete/job)' },
                    ].map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={[styles.activityOption, editActivity === item.id && styles.activityOptionActive]}
                        onPress={() => setEditActivity(item.id as ActivityLevel)}
                      >
                        <Text style={[styles.activityOptionText, editActivity === item.id && styles.activityOptionTextActive]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {/* Goal Selector */}
              <View style={styles.formRow}>
                <View style={[styles.formCol, { width: '100%' }]}>
                  <Text style={styles.formLabel}>Nutrition Goal</Text>
                  <View style={styles.genderSelectRow}>
                    <TouchableOpacity
                      style={[styles.genderBtn, editGoal === 'lose' && styles.genderBtnActive, { flex: 1 }]}
                      onPress={() => setEditGoal('lose')}
                    >
                      <Text style={[styles.genderBtnText, editGoal === 'lose' && styles.genderBtnTextActive]}>Lose Weight</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.genderBtn, editGoal === 'maintain' && styles.genderBtnActive, { flex: 1 }]}
                      onPress={() => setEditGoal('maintain')}
                    >
                      <Text style={[styles.genderBtnText, editGoal === 'maintain' && styles.genderBtnTextActive]}>Maintain</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.genderBtn, editGoal === 'gain' && styles.genderBtnActive, { flex: 1 }]}
                      onPress={() => setEditGoal('gain')}
                    >
                      <Text style={[styles.genderBtnText, editGoal === 'gain' && styles.genderBtnTextActive]}>Gain Muscle</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <AppButton
                label="Apply Calculations to Goals"
                onPress={handleApplyCalculated}
                style={styles.applyBtn}
              />
            </View>
          )}

          {/* Action buttons */}
          <AppButton label="SAVE CHANGES" onPress={handleSave} style={styles.saveButton} />

          <TouchableOpacity style={styles.resetButton} onPress={handleResetSetup}>
            <MaterialCommunityIcons name="refresh" size={18} color={Colors.danger} />
            <Text style={styles.resetButtonText}>Reset Onboarding & Clear Goals</Text>
          </TouchableOpacity>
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
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backText: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 60,
  },
  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 20,
    marginBottom: 10,
    marginLeft: 4,
  },
  targetsCard: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  inputGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  inputValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  input: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'right',
    minWidth: 70,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  unit: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    width: 32,
  },
  profileCard: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },
  profileSummaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  editProfileBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.primary + '18',
  },
  profileGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
  },
  profileGridItem: {
    flex: 1,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  gridLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  gridValue: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  expenditureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  expenditureCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  expLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  expVal: {
    fontSize: 16,
    color: Colors.warning,
    fontWeight: '800',
  },
  verticalDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  formRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  formCol: {
    flex: 1,
  },
  formLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    marginLeft: 2,
  },
  formInput: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    color: Colors.textPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  genderSelectRow: {
    flexDirection: 'row',
    gap: 8,
  },
  genderBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  genderBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  genderBtnText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  genderBtnTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  pickerReplacement: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 6,
    gap: 4,
  },
  activityOption: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  activityOptionActive: {
    backgroundColor: Colors.primary + '18',
  },
  activityOptionText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  activityOptionTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  applyBtn: {
    marginTop: 16,
    backgroundColor: Colors.success,
  },
  saveButton: {
    marginTop: 28,
  },
  resetButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.danger + '33',
    backgroundColor: Colors.danger + '0D',
  },
  resetButtonText: {
    color: Colors.danger,
    fontSize: 13,
    fontWeight: '700',
  },
});

