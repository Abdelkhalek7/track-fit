import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../hooks/useAuth';
import { mealsService } from '../../services/meals.service';
import { RootState } from '../../store';

export const LogMealScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { token } = useAuth();
  const { selectedDate } = useSelector((state: RootState) => state.nutrition);

  // Read default meal type passed from navigation (e.g. 'Lunch'), fallback to 'Breakfast'
  const defaultMeal = route.params?.defaultMeal || 'Breakfast';
  const initialMealType = ['breakfast', 'lunch', 'dinner', 'snacks'].includes(defaultMeal.toLowerCase())
    ? defaultMeal.charAt(0).toUpperCase() + defaultMeal.slice(1).toLowerCase()
    : 'Breakfast';

  const [mealType, setMealType] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'>(initialMealType as any);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Selected standard food state
  const [selectedFood, setSelectedFood] = useState<any | null>(null);
  const [weight, setWeight] = useState('100');

  // Custom food entry state
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customFiber, setCustomFiber] = useState('');
  const [customWeight, setCustomWeight] = useState('100');

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Real-time search debouncing
  useEffect(() => {
    if (search.trim() === '') {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      if (!token) return;
      setIsSearching(true);
      try {
        const results = await mealsService.searchFoods(search, token);
        setSearchResults(results);
      } catch (err) {
        console.error('Search foods API error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 450);

    return () => clearTimeout(delayDebounceFn);
  }, [search, token]);

  const handleSelectFood = (food: any) => {
    setSelectedFood(food);
    setWeight('100'); // Default to 100g
    setShowCustomForm(false);
  };

  const handleLogStandardFood = async () => {
    if (!token || !selectedFood) return;

    const numericWeight = parseFloat(weight);
    if (isNaN(numericWeight) || numericWeight <= 0) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight in grams greater than 0.');
      return;
    }

    setIsSubmitting(true);
    try {
      await mealsService.logMeal({
        foodId: selectedFood._id,
        weight: numericWeight,
        mealType: mealType.toLowerCase(),
        date: selectedDate
      }, token);

      if (route.params?.onLogComplete) {
        route.params.onLogComplete();
      }
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Logging Failed', err.message || 'An error occurred while logging the meal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogCustomFood = async () => {
    if (!token) return;
    if (!customName.trim()) {
      Alert.alert('Required Field', 'Please enter a name for the custom food.');
      return;
    }

    const numericWeight = parseFloat(customWeight);
    if (isNaN(numericWeight) || numericWeight <= 0) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight in grams greater than 0.');
      return;
    }

    setIsSubmitting(true);
    try {
      await mealsService.logMeal({
        name: customName.trim(),
        weight: numericWeight,
        mealType: mealType.toLowerCase(),
        date: selectedDate,
        calories: parseFloat(customCalories) || 0,
        protein: parseFloat(customProtein) || 0,
        carbs: parseFloat(customCarbs) || 0,
        fat: parseFloat(customFat) || 0,
        fiber: parseFloat(customFiber) || 0
      }, token);

      if (route.params?.onLogComplete) {
        route.params.onLogComplete();
      }
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Logging Failed', err.message || 'An error occurred while saving custom food.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper for dynamic nutrient calculation
  const calculateNutrient = (baseValue: number) => {
    const numericWeight = parseFloat(weight) || 0;
    return Math.round((baseValue * numericWeight / 100) * 10) / 10;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={styles.container}
      >
        {/* Header Block */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Log your Food</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* Meal Type Selection Selector */}
          <View style={styles.mealTypesRow}>
            {(['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as const).map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.mealTypeTab, mealType === type && styles.mealTypeTabActive]}
                onPress={() => setMealType(type)}
              >
                <Text style={[styles.mealTypeTabText, mealType === type && styles.mealTypeTabTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          
          {/* Portion Log Calculator Card */}
          {selectedFood && (
            <View style={styles.calculatorCard}>
              <View style={styles.calcHeader}>
                <Text style={styles.calcTitle}>SELECTED ITEM</Text>
                <TouchableOpacity onPress={() => setSelectedFood(null)}>
                  <MaterialCommunityIcons name="close-circle" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <Text style={styles.selectedFoodName}>
                {selectedFood.name_en} {selectedFood.name_ar ? `/ ${selectedFood.name_ar}` : ''}
              </Text>
              <Text style={styles.categoryBadge}>{selectedFood.category ? selectedFood.category.toUpperCase() : 'RAW'}</Text>

              <View style={styles.calcRow}>
                <View style={styles.weightInputContainer}>
                  <Text style={styles.inputLabel}>Weight (g)</Text>
                  <TextInput
                    style={styles.weightInput}
                    keyboardType="numeric"
                    value={weight}
                    onChangeText={setWeight}
                    placeholder="100"
                  />
                </View>

                {/* Real-time Macro Multipliers */}
                <View style={styles.macroSumContainer}>
                  <Text style={styles.macroSumHeader}>Portion Values</Text>
                  <Text style={styles.calcCalories}>
                    {calculateNutrient(selectedFood.calories)} kcal
                  </Text>
                  <View style={styles.calcMacros}>
                    <Text style={[styles.calcMacroText, { color: Colors.tertiary }]}>
                      {calculateNutrient(selectedFood.protein)}g P
                    </Text>
                    <Text style={[styles.calcMacroText, { color: Colors.primary }]}>
                      {calculateNutrient(selectedFood.carbs)}g C
                    </Text>
                    <Text style={[styles.calcMacroText, { color: Colors.secondary }]}>
                      {calculateNutrient(selectedFood.fat)}g F
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity 
                style={styles.primaryActionBtn} 
                onPress={handleLogStandardFood}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={Colors.onPrimary} />
                ) : (
                  <Text style={styles.primaryActionBtnText}>LOG THIS FOOD</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Search Inputs Section */}
          {!selectedFood && !showCustomForm && (
            <View style={styles.searchSection}>
              <View style={styles.searchBarContainer}>
                <MaterialCommunityIcons name="magnify" size={20} color={Colors.textSecondary} style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search food in English or Arabic..."
                  placeholderTextColor={Colors.textMuted}
                  value={search}
                  onChangeText={setSearch}
                  autoFocus={true}
                />
                {search.length > 0 && (
                  <TouchableOpacity onPress={() => setSearch('')}>
                    <MaterialCommunityIcons name="close" size={18} color={Colors.textSecondary} />
                  </TouchableOpacity>
                )}
              </View>

              {isSearching ? (
                <ActivityIndicator color={Colors.primary} style={{ marginVertical: 30 }} size="large" />
              ) : searchResults.length > 0 ? (
                <View style={styles.resultsContainer}>
                  <Text style={styles.sectionLabel}>SEARCH RESULTS ({searchResults.length})</Text>
                  {searchResults.map((item) => (
                    <TouchableOpacity
                      key={item._id}
                      style={styles.foodRow}
                      onPress={() => handleSelectFood(item)}
                    >
                      <View style={styles.foodRowLeft}>
                        <Text style={styles.foodNameText} numberOfLines={1}>
                          {item.name_en}
                        </Text>
                        {item.name_ar && (
                          <Text style={styles.arabicSubText} numberOfLines={1}>
                            {item.name_ar}
                          </Text>
                        )}
                        <Text style={styles.foodInfoPer100}>
                          {item.calories} kcal / 100g  •  P: {item.protein}g | C: {item.carbs}g | F: {item.fat}g
                        </Text>
                      </View>
                      <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.primary} />
                    </TouchableOpacity>
                  ))}
                </View>
              ) : search.trim() !== '' ? (
                <View style={styles.noResultsBox}>
                  <MaterialCommunityIcons name="cloud-search-outline" size={40} color={Colors.textMuted} />
                  <Text style={styles.noResultsText}>No foods found matching "{search}"</Text>
                  <Text style={styles.noResultsSub}>Double check spelling or add a Custom Food below.</Text>
                </View>
              ) : null}
            </View>
          )}

          {/* Custom Food Form Toggle */}
          {!selectedFood && (
            <View style={styles.customSection}>
              <TouchableOpacity 
                style={[styles.customToggleHeader, showCustomForm && styles.customToggleHeaderActive]}
                onPress={() => {
                  setShowCustomForm(!showCustomForm);
                  setSelectedFood(null);
                }}
              >
                <MaterialCommunityIcons 
                  name={showCustomForm ? "chevron-down" : "plus"} 
                  size={20} 
                  color={Colors.primary} 
                />
                <Text style={styles.customToggleText}>
                  {showCustomForm ? "Close Custom Food Form" : "Create Custom Food / Add Manually"}
                </Text>
              </TouchableOpacity>

              {showCustomForm && (
                <View style={styles.customFormCard}>
                  <Text style={styles.formTitle}>MANUAL NUTRIENT LOGGER</Text>

                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Food Name *</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. Grandma's Apple Pie"
                      placeholderTextColor={Colors.textMuted}
                      value={customName}
                      onChangeText={setCustomName}
                    />
                  </View>

                  <View style={styles.formRow}>
                    <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                      <Text style={styles.formLabel}>Weight (g) *</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="numeric"
                        placeholder="100"
                        placeholderTextColor={Colors.textMuted}
                        value={customWeight}
                        onChangeText={setCustomWeight}
                      />
                    </View>
                    <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                      <Text style={styles.formLabel}>Calories (kcal)</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="numeric"
                        placeholder="0"
                        placeholderTextColor={Colors.textMuted}
                        value={customCalories}
                        onChangeText={setCustomCalories}
                      />
                    </View>
                  </View>

                  <View style={styles.formRow}>
                    <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
                      <Text style={[styles.formLabel, { color: Colors.tertiary }]}>Protein (g)</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="numeric"
                        placeholder="0"
                        placeholderTextColor={Colors.textMuted}
                        value={customProtein}
                        onChangeText={setCustomProtein}
                      />
                    </View>
                    <View style={[styles.formGroup, { flex: 1, marginHorizontal: 6 }]}>
                      <Text style={[styles.formLabel, { color: Colors.primary }]}>Carbs (g)</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="numeric"
                        placeholder="0"
                        placeholderTextColor={Colors.textMuted}
                        value={customCarbs}
                        onChangeText={setCustomCarbs}
                      />
                    </View>
                    <View style={[styles.formGroup, { flex: 1, marginLeft: 6 }]}>
                      <Text style={[styles.formLabel, { color: Colors.secondary }]}>Fat (g)</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="numeric"
                        placeholder="0"
                        placeholderTextColor={Colors.textMuted}
                        value={customFat}
                        onChangeText={setCustomFat}
                      />
                    </View>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Dietary Fiber (g)</Text>
                    <TextInput
                      style={styles.formInput}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor={Colors.textMuted}
                      value={customFiber}
                      onChangeText={setCustomFiber}
                    />
                  </View>

                  <TouchableOpacity 
                    style={styles.primaryActionBtn} 
                    onPress={handleLogCustomFood}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color={Colors.onPrimary} />
                    ) : (
                      <Text style={styles.primaryActionBtnText}>LOG CUSTOM FOOD</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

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
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    width: 60,
  },
  backText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  mealTypesRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 8,
    padding: 3,
    gap: 4,
  },
  mealTypeTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  mealTypeTabActive: {
    backgroundColor: Colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  mealTypeTabText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  mealTypeTabTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 60,
  },
  searchSection: {
    marginBottom: 16,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 52,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
    height: '100%',
  },
  resultsContainer: {
    marginTop: 16,
  },
  sectionLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
  },
  foodRowLeft: {
    flex: 1,
    marginRight: 12,
  },
  foodNameText: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  arabicSubText: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
    fontWeight: '500',
  },
  foodInfoPer100: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 6,
  },
  noResultsBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 16,
  },
  noResultsText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
    marginTop: 12,
  },
  noResultsSub: {
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  calculatorCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.primary + '44',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  calcHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  calcTitle: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  selectedFoodName: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.surfaceAlt,
    color: Colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 16,
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    gap: 16,
  },
  weightInputContainer: {
    flex: 1,
  },
  inputLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  weightInput: {
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  macroSumContainer: {
    flex: 1.5,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  macroSumHeader: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  calcCalories: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  calcMacros: {
    flexDirection: 'row',
    gap: 8,
  },
  calcMacroText: {
    fontSize: 11,
    fontWeight: '700',
  },
  primaryActionBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryActionBtnText: {
    color: Colors.onPrimary,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  customSection: {
    marginTop: 8,
  },
  customToggleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
  },
  customToggleHeaderActive: {
    borderColor: Colors.primary + '55',
    backgroundColor: Colors.surfaceAlt,
  },
  customToggleText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  customFormCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
  },
  formTitle: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 16,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 14,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  formLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 10,
    color: Colors.textPrimary,
    fontSize: 14,
  },
});
