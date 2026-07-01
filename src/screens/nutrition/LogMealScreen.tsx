import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Modal } from 'react-native';
import { Alert } from '../../utils/alertUtils';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../hooks/useAuth';
import { mealsService } from '../../services/meals.service';
import { RootState } from '../../store';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';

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

  // State Management
  const [mealType, setMealType] = useState<string>(initialMealType);
  const [customMealTypes, setCustomMealTypes] = useState<string[]>([]);
  const [showCustomMealInput, setShowCustomMealInput] = useState(false);
  const [newMealTypeName, setNewMealTypeName] = useState('');

  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Barcode scanner state
  const [showScanner, setShowScanner] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);

  // Log Cart staging queue
  const [stagedItems, setStagedItems] = useState<any[]>([]);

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

  // Initialize and handle dynamic defaultMeal routing parameters
  useEffect(() => {
    if (defaultMeal) {
      const lower = defaultMeal.toLowerCase();
      if (lower === 'other') {
        setShowCustomMealInput(true);
      } else if (!['breakfast', 'lunch', 'dinner', 'snacks'].includes(lower)) {
        const pretty = defaultMeal.charAt(0).toUpperCase() + defaultMeal.slice(1);
        setCustomMealTypes([pretty]);
        setMealType(pretty);
      } else {
        const pretty = defaultMeal.charAt(0).toUpperCase() + defaultMeal.slice(1).toLowerCase();
        setMealType(pretty);
      }
    }
  }, [defaultMeal]);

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

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (isScanning) return;
    setIsScanning(true);
    
    // Play success feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Close scanner
    setShowScanner(false);
    
    try {
      if (!token) return;
      
      const foodItem = await mealsService.fetchFoodByBarcode(data, token);
      if (foodItem) {
        setSelectedFood(foodItem);
        setWeight('100');
        setShowCustomForm(false);
        Alert.alert('Scanned successfully!', `Identified product:\n${foodItem.name_en || foodItem.name_ar}`);
      } else {
        Alert.alert('Not Found', 'Product barcode not found in local or global database.');
      }
    } catch (err: any) {
      Alert.alert('Scanner Error', err.message || 'Failed to search scanned product.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleOpenScanner = async () => {
    if (!permission) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert('Permission Denied', 'Camera permission is required to scan food barcodes.');
        return;
      }
    } else if (!permission.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert('Permission Denied', 'Camera permission is required to scan food barcodes.');
        return;
      }
    }
    setShowScanner(true);
  };

  // Helper for dynamic nutrient calculation
  const calculateNutrient = (baseValue: number) => {
    const numericWeight = parseFloat(weight) || 0;
    return Math.round((baseValue * numericWeight / 100) * 10) / 10;
  };

  // Stage a standard food item into the log cart
  const handleStageStandardFood = () => {
    if (!selectedFood) return;

    const numericWeight = parseFloat(weight);
    if (isNaN(numericWeight) || numericWeight <= 0) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight in grams greater than 0.');
      return;
    }

    const scaledCalories = calculateNutrient(selectedFood.calories);
    const scaledProtein = calculateNutrient(selectedFood.protein);
    const scaledCarbs = calculateNutrient(selectedFood.carbs);
    const scaledFat = calculateNutrient(selectedFood.fat);
    const scaledFiber = calculateNutrient(selectedFood.fiber || 0);

    const newStagedItem = {
      id: Math.random().toString(36).substring(2, 9),
      foodId: selectedFood._id,
      name: selectedFood.name_en || selectedFood.name_ar || 'Unknown Food',
      name_en: selectedFood.name_en || '',
      name_ar: selectedFood.name_ar || '',
      weight: numericWeight,
      calories: scaledCalories,
      protein: scaledProtein,
      carbs: scaledCarbs,
      fat: scaledFat,
      fiber: scaledFiber,
      isCustom: false
    };

    setStagedItems(prev => [newStagedItem, ...prev]);
    
    // Clear item selection and search inputs
    setSelectedFood(null);
    setSearch('');
    setSearchResults([]);
  };

  // Stage a manual custom food entry into the log cart
  const handleStageCustomFood = () => {
    if (!customName.trim()) {
      Alert.alert('Required Field', 'Please enter a name for the custom food.');
      return;
    }

    const numericWeight = parseFloat(customWeight);
    if (isNaN(numericWeight) || numericWeight <= 0) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight in grams greater than 0.');
      return;
    }

    const newStagedItem = {
      id: Math.random().toString(36).substring(2, 9),
      foodId: undefined,
      name: customName.trim(),
      name_en: customName.trim(),
      name_ar: customName.trim(),
      weight: numericWeight,
      calories: parseFloat(customCalories) || 0,
      protein: parseFloat(customProtein) || 0,
      carbs: parseFloat(customCarbs) || 0,
      fat: parseFloat(customFat) || 0,
      fiber: parseFloat(customFiber) || 0,
      isCustom: true
    };

    setStagedItems(prev => [newStagedItem, ...prev]);

    // Clear form inputs
    setCustomName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setCustomFiber('');
    setCustomWeight('100');
    setShowCustomForm(false);
  };

  // Submits the staged cart using the bulk log API route
  const handleLogBatch = async () => {
    if (!token || stagedItems.length === 0) return;

    setIsSubmitting(true);
    try {
      const apiItems = stagedItems.map(item => {
        if (item.isCustom) {
          return {
            name: item.name,
            weight: item.weight,
            calories: item.calories,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
            fiber: item.fiber
          };
        } else {
          return {
            foodId: item.foodId,
            weight: item.weight
          };
        }
      });

      await mealsService.logMealBatch({
        mealType: mealType.toLowerCase(),
        date: selectedDate,
        items: apiItems
      }, token);

      if (route.params?.onLogComplete) {
        route.params.onLogComplete();
      }
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Logging Failed', err.message || 'An error occurred while logging the meal batch.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate live aggregate sums for current staging cart
  const totalMacros = stagedItems.reduce((acc, curr) => {
    acc.calories += curr.calories;
    acc.protein += curr.protein;
    acc.carbs += curr.carbs;
    acc.fat += curr.fat;
    acc.fiber += curr.fiber;
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });

  totalMacros.calories = Math.round(totalMacros.calories * 10) / 10;
  totalMacros.protein = Math.round(totalMacros.protein * 10) / 10;
  totalMacros.carbs = Math.round(totalMacros.carbs * 10) / 10;
  totalMacros.fat = Math.round(totalMacros.fat * 10) / 10;

  const coreTabs = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
  const allTabs = [...coreTabs, ...customMealTypes];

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

          {/* Meal Type Selection Tabs */}
          <View style={styles.mealTypesRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mealTypesScroll}>
              {allTabs.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.mealTypeTab, mealType === type && styles.mealTypeTabActive]}
                  onPress={() => {
                    setMealType(type);
                    setShowCustomMealInput(false);
                  }}
                >
                  <Text style={[styles.mealTypeTabText, mealType === type && styles.mealTypeTabTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={[styles.mealTypeTab, showCustomMealInput && styles.mealTypeTabActive]}
                onPress={() => setShowCustomMealInput(true)}
              >
                <Text style={[styles.mealTypeTabText, showCustomMealInput && styles.mealTypeTabTextActive, { color: Colors.primary }]}>
                  + Custom
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          
          {/* Custom Meal Category Entry Card */}
          {showCustomMealInput && (
            <View style={styles.customMealInputCard}>
              <Text style={styles.customMealInputLabel}>Custom Meal Category Name</Text>
              <View style={styles.customMealInputRow}>
                <TextInput
                  style={styles.customMealInput}
                  placeholder="e.g. Pre-Workout, Snack 2..."
                  placeholderTextColor={Colors.textMuted}
                  value={newMealTypeName}
                  onChangeText={setNewMealTypeName}
                  autoFocus={true}
                />
                <TouchableOpacity
                  style={styles.customMealConfirmBtn}
                  onPress={() => {
                    const name = newMealTypeName.trim();
                    if (!name) {
                      Alert.alert('Required', 'Please enter a meal name.');
                      return;
                    }
                    const pretty = name.charAt(0).toUpperCase() + name.slice(1);
                    if (!customMealTypes.includes(pretty)) {
                      setCustomMealTypes(prev => [...prev, pretty]);
                    }
                    setMealType(pretty);
                    setShowCustomMealInput(false);
                    setNewMealTypeName('');
                  }}
                >
                  <Text style={styles.customMealConfirmBtnText}>Apply</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.customMealCancelBtn}
                  onPress={() => {
                    setShowCustomMealInput(false);
                    setNewMealTypeName('');
                    if (!customMealTypes.includes(mealType)) {
                      setMealType('Breakfast');
                    }
                  }}
                >
                  <MaterialCommunityIcons name="close" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
          )}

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
                onPress={handleStageStandardFood}
              >
                <Text style={styles.primaryActionBtnText}>+ ADD TO LOG CART</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Search Inputs Section */}
          {!selectedFood && !showCustomForm && (
            <View style={styles.searchSection}>
              <View style={styles.searchRow}>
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
                <TouchableOpacity
                  style={styles.scanButton}
                  onPress={handleOpenScanner}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons name="barcode-scan" size={22} color={Colors.primary} />
                </TouchableOpacity>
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
                  <Text style={styles.noResultsText}>No foods found matching &quot;{search}&quot;</Text>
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
                    onPress={handleStageCustomFood}
                  >
                    <Text style={styles.primaryActionBtnText}>+ ADD TO LOG CART</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* Staged Items Cart Section */}
          {stagedItems.length > 0 && (
            <View style={styles.stagedSection}>
              <View style={styles.stagedHeaderRow}>
                <Text style={styles.stagedTitle}>LOG CART ({stagedItems.length})</Text>
                <TouchableOpacity onPress={() => setStagedItems([])}>
                  <Text style={styles.clearCartText}>Clear All</Text>
                </TouchableOpacity>
              </View>

              {stagedItems.map((item) => (
                <View key={item.id} style={styles.stagedFoodCard}>
                  <View style={styles.stagedFoodMain}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                      <Text style={styles.stagedFoodNameText} numberOfLines={1}>{item.name}</Text>
                      <Text style={styles.stagedFoodSub}>
                        {item.weight}g  •  {item.calories} kcal
                      </Text>
                    </View>
                    <View style={styles.stagedFoodMacros}>
                      <Text style={[styles.stagedMacroText, { color: Colors.tertiary }]}>{item.protein}g P</Text>
                      <Text style={[styles.stagedMacroText, { color: Colors.primary }]}>{item.carbs}g C</Text>
                      <Text style={[styles.stagedMacroText, { color: Colors.secondary }]}>{item.fat}g F</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setStagedItems(prev => prev.filter(x => x.id !== item.id))}
                      style={styles.stagedFoodRemoveBtn}
                    >
                      <MaterialCommunityIcons name="trash-can-outline" size={20} color={Colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              {/* Live Batch Summary Card */}
              <View style={styles.summaryCard}>
                <Text style={styles.summaryCardTitle}>LOG CART BATCH TOTALS</Text>
                <View style={styles.summaryMacrosRow}>
                  <View style={styles.summaryMacroCol}>
                    <Text style={styles.summaryMacroVal}>{totalMacros.calories}</Text>
                    <Text style={styles.summaryMacroLabel}>KCAL</Text>
                  </View>
                  <View style={styles.summaryMacroCol}>
                    <Text style={[styles.summaryMacroVal, { color: Colors.tertiary }]}>{totalMacros.protein}g</Text>
                    <Text style={styles.summaryMacroLabel}>PROTEIN</Text>
                  </View>
                  <View style={styles.summaryMacroCol}>
                    <Text style={[styles.summaryMacroVal, { color: Colors.primary }]}>{totalMacros.carbs}g</Text>
                    <Text style={styles.summaryMacroLabel}>CARBS</Text>
                  </View>
                  <View style={styles.summaryMacroCol}>
                    <Text style={[styles.summaryMacroVal, { color: Colors.secondary }]}>{totalMacros.fat}g</Text>
                    <Text style={styles.summaryMacroLabel}>FAT</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

        </ScrollView>

        {/* Sticky Bottom Footer Submit Button */}
        {stagedItems.length > 0 && (
          <View style={styles.footerContainer}>
            <View style={styles.footerInfo}>
              <Text style={styles.footerCartText}>
                {stagedItems.length} {stagedItems.length === 1 ? 'item' : 'items'} staged
              </Text>
              <Text style={styles.footerCalText}>{totalMacros.calories} kcal total</Text>
            </View>
            <TouchableOpacity
              style={styles.footerSubmitBtn}
              onPress={handleLogBatch}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color={Colors.onPrimary} size="small" />
              ) : (
                <Text style={styles.footerSubmitBtnText}>
                  LOG TO {mealType.toUpperCase()}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>

      {/* Barcode Scanner Modal */}
      <Modal
        visible={showScanner}
        animationType="slide"
        onRequestClose={() => setShowScanner(false)}
      >
        <SafeAreaView style={styles.scannerContainer} edges={['top', 'bottom']}>
          <View style={styles.scannerHeader}>
            <TouchableOpacity onPress={() => setShowScanner(false)} style={styles.scannerCloseBtn}>
              <Ionicons name="arrow-back" size={24} color={Colors.primary} />
              <Text style={styles.scannerCloseText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.scannerHeaderTitle}>Scan Food Barcode</Text>
            <View style={{ width: 40 }} />
          </View>

          {showScanner && (
            <View style={styles.cameraWrapper}>
              <CameraView
                style={StyleSheet.absoluteFillObject}
                facing="back"
                onBarcodeScanned={isScanning ? undefined : handleBarcodeScanned}
                barcodeScannerSettings={{
                  barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
                }}
              />

              {/* Reticle Focus Frame */}
              <View style={styles.reticleContainer}>
                <View style={styles.reticleFrame}>
                  <View style={[styles.reticleCorner, styles.topLeft]} />
                  <View style={[styles.reticleCorner, styles.topRight]} />
                  <View style={[styles.reticleCorner, styles.bottomLeft]} />
                  <View style={[styles.reticleCorner, styles.bottomRight]} />
                  
                  {/* Dynamic laser scanning line */}
                  <View style={styles.laserLine} />
                </View>
                <Text style={styles.reticleInstructions}>
                  Center the food item&apos;s barcode within the frame to scan automatically.
                </Text>
              </View>
            </View>
          )}
        </SafeAreaView>
      </Modal>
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
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 8,
    padding: 3,
  },
  mealTypesScroll: {
    flexDirection: 'row',
    gap: 4,
  },
  mealTypeTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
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
    paddingBottom: 120,
  },
  customMealInputCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.primary + '55',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  customMealInputLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  customMealInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customMealInput: {
    flex: 1,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: Colors.textPrimary,
    fontSize: 14,
  },
  customMealConfirmBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  customMealConfirmBtnText: {
    color: Colors.onPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
  customMealCancelBtn: {
    padding: 4,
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
    marginBottom: 16,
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
  stagedSection: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 16,
  },
  stagedHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stagedTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  clearCartText: {
    color: Colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  stagedFoodCard: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  stagedFoodMain: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stagedFoodNameText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  stagedFoodSub: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  stagedFoodMacros: {
    flexDirection: 'row',
    gap: 8,
    marginRight: 12,
  },
  stagedMacroText: {
    fontSize: 11,
    fontWeight: '700',
  },
  stagedFoodRemoveBtn: {
    padding: 4,
  },
  summaryCard: {
    backgroundColor: Colors.surfaceAlt,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
    marginBottom: 16,
  },
  summaryCardTitle: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 10,
    textAlign: 'center',
  },
  summaryMacrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryMacroCol: {
    alignItems: 'center',
  },
  summaryMacroVal: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  summaryMacroLabel: {
    color: Colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  footerInfo: {
    flex: 1,
  },
  footerCartText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  footerCalText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  footerSubmitBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 140,
  },
  footerSubmitBtnText: {
    color: Colors.onPrimary,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  scanButton: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  scannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#222',
    backgroundColor: '#111',
  },
  scannerCloseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scannerCloseText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  scannerHeaderTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  cameraWrapper: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  reticleContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  reticleFrame: {
    width: 280,
    height: 180,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reticleCorner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: Colors.primary,
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  laserLine: {
    width: '90%',
    height: 2,
    backgroundColor: Colors.danger,
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  reticleInstructions: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 24,
    paddingHorizontal: 40,
    lineHeight: 20,
  },
});
