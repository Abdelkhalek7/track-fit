import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useDispatch } from 'react-redux';
import { Colors } from '../../constants/colors';
import { setSelectedDate } from '../../store/slices/nutritionSlice';

interface DateSelectorProps {
  date: string; // YYYY-MM-DD
}

export const DateSelector = ({ date }: DateSelectorProps) => {
  const dispatch = useDispatch();

  const getLabel = () => {
    const today = new Date().toISOString().split('T')[0];
    
    const prev = new Date();
    prev.setDate(prev.getDate() - 1);
    const yesterday = prev.toISOString().split('T')[0];

    const next = new Date();
    next.setDate(next.getDate() + 1);
    const tomorrow = next.toISOString().split('T')[0];

    if (date === today) return 'TODAY';
    if (date === yesterday) return 'YESTERDAY';
    if (date === tomorrow) return 'TOMORROW';
    return 'DATE';
  };

  const handlePrevDay = () => {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    const dateStr = d.toISOString().split('T')[0];
    dispatch(setSelectedDate(dateStr));
  };

  const handleNextDay = () => {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    const dateStr = d.toISOString().split('T')[0];
    dispatch(setSelectedDate(dateStr));
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.navButton} onPress={handlePrevDay}>
        <Text style={styles.navIcon}>‹</Text>
      </TouchableOpacity>

      <View style={styles.centerCol}>
        <Text style={styles.todayText}>{getLabel()}</Text>
        <Text style={styles.dateText}>{new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
      </View>

      <TouchableOpacity style={styles.navButton} onPress={handleNextDay}>
        <Text style={styles.navIcon}>›</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 12,
  },
  navButton: {
    padding: 8,
  },
  navIcon: {
    color: Colors.textSecondary,
    fontSize: 24,
    lineHeight: 24,
  },
  centerCol: {
    alignItems: 'center',
  },
  todayText: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  dateText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});
