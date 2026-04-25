import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/colors';

interface DateSelectorProps {
  date: string; // ISO date string
}

export const DateSelector = ({ date }: DateSelectorProps) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.navButton}>
        <Text style={styles.navIcon}>‹</Text>
      </TouchableOpacity>

      <View style={styles.centerCol}>
        <Text style={styles.todayText}>TODAY</Text>
        <Text style={styles.dateText}>{new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
      </View>

      <TouchableOpacity style={styles.navButton}>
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
