import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/colors';
import { Meal } from '../../types/nutrition.types';
import { FoodItemRow } from './FoodItemRow';

interface MealSectionProps {
  meal: Meal;
  onAddPress?: () => void;
  onDeleteFood?: (foodId: string) => void;
}

export const MealSection = ({ meal, onAddPress, onDeleteFood }: MealSectionProps) => {
  const mealCalories = meal.items.reduce((sum, item) => sum + item.calories, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{meal.type.toUpperCase()}</Text>
        <Text style={styles.caloriesText}>{mealCalories} kcal</Text>
      </View>
      <View style={styles.itemsContainer}>
        {meal.items.map((item, index) => (
          <FoodItemRow 
            key={`${item.id}-${index}`} 
            item={item} 
            onDelete={onDeleteFood ? () => onDeleteFood(item.id) : undefined}
          />
        ))}
      </View>
      {onAddPress && (
        <TouchableOpacity style={styles.addButton} onPress={onAddPress}>
          <Text style={styles.addText}>+ Add Food</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: 12,
    marginBottom: 8,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  caloriesText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  itemsContainer: {
    marginBottom: 8,
  },
  addButton: {
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(77, 142, 255, 0.1)',
    borderRadius: 8,
    marginTop: 8,
  },
  addText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
