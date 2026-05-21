import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { FoodItem } from '../../types/nutrition.types';

interface FoodItemRowProps {
  item: FoodItem;
  onDelete?: () => void;
}

export const FoodItemRow = ({ item, onDelete }: FoodItemRowProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.mainInfo}>
        <View style={styles.nameContainer}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          {item.brand && <Text style={styles.brand} numberOfLines={1}>{item.brand}</Text>}
        </View>
        <View style={styles.rightHeader}>
          <Text style={styles.calories}>{item.calories} kcal</Text>
          {onDelete && (
            <TouchableOpacity onPress={onDelete} style={styles.deleteButton} activeOpacity={0.7}>
              <MaterialCommunityIcons name="trash-can-outline" size={16} color={Colors.danger} />
            </TouchableOpacity>
          )}
        </View>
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
  nameContainer: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  brand: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 1,
  },
  rightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  calories: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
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
