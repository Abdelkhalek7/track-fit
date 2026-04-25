import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/colors';
import { FoodItem } from '../../types/nutrition.types';

interface FoodItemRowProps {
  item: FoodItem;
}

export const FoodItemRow = ({ item }: FoodItemRowProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.mainInfo}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.calories}>{item.calories} kcal</Text>
      </View>
      <View style={styles.macrosRow}>
        <View style={styles.macroBadge}>
          <View style={[styles.macroDot, { backgroundColor: Colors.tertiary }]} />
          <Text style={styles.macroText}>{item.proteinG}g P</Text>
        </View>
        <View style={styles.macroBadge}>
          <View style={[styles.macroDot, { backgroundColor: Colors.primary }]} />
          <Text style={styles.macroText}>{item.carbsG}g C</Text>
        </View>
        <View style={styles.macroBadge}>
          <View style={[styles.macroDot, { backgroundColor: Colors.secondary }]} />
          <Text style={styles.macroText}>{item.fatG}g F</Text>
        </View>
        <Text style={styles.quantityText}>{item.quantity} {item.unit}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(30, 42, 58, 0.5)',
  },
  mainInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  calories: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  macrosRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  macroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  macroDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  macroText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  quantityText: {
    color: Colors.textMuted,
    fontSize: 12,
    marginLeft: 'auto',
  },
});
