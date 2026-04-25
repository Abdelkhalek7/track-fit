import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../../constants/colors';

const RECENT_FOODS = [
  { id: '1', name: 'Scrambled Eggs', calories: 210, macros: '18g P | 15g F | 2g C' },
  { id: '2', name: 'Grilled Chicken Breast', calories: 220, macros: '42g P | 5g F | 0g C' },
  { id: '3', name: 'Avocado', calories: 150, macros: '2g P | 15g F | 8g C' },
];

export const LogMealScreen = () => {
  const navigation = useNavigation();
  const [search, setSearch] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backText}>← Log Meal</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.searchInput}
            placeholder="🔍 Search food..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>RECENT FOODS</Text>
          <FlatList
            data={RECENT_FOODS}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.foodRow}>
                <View>
                  <Text style={styles.foodName}>{item.name}</Text>
                  <Text style={styles.foodMacros}>{item.macros}</Text>
                </View>
                <Text style={styles.foodCalories}>{item.calories} kcal</Text>
              </TouchableOpacity>
            )}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MY FOODS / CUSTOM</Text>
          <TouchableOpacity style={styles.customRow}>
            <Text style={styles.customActionText}>+ Create Custom Food</Text>
          </TouchableOpacity>
        </View>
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
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    marginBottom: 16,
  },
  backText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  searchInput: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    color: Colors.textPrimary,
    fontSize: 16,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceAlt,
    backgroundColor: Colors.surface,
  },
  foodName: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  foodMacros: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  foodCalories: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  customRow: {
    padding: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceAlt,
  },
  customActionText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '500',
  },
});
