import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface StatsCardProps {
  items: Array<{
    label: string;
    value: string;
    subLabel?: string;
  }>;
}

export const StatsCard = ({ items }: StatsCardProps) => {
  return (
    <View style={styles.container}>
      {items.map((item, index) => (
        <View key={index} style={[styles.statBox, index > 0 && styles.borderLeft]}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.value}>
            {item.value} {item.subLabel && <Text style={styles.subLabel}>{item.subLabel}</Text>}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#1E2A3A',
    gap: 1,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: 16,
    flexDirection: 'column',
    gap: 4,
  },
  borderLeft: {
    borderLeftWidth: 1,
    borderLeftColor: '#1E2A3A',
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  value: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
  },
  subLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
});
