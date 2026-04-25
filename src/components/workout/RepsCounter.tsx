import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface RepsCounterProps {
  reps: number;
  range: number;
  tempo: 'Controlled' | 'Fast' | 'Explosive';
  status: 'Good' | 'Poor' | 'Excellent';
}

export const RepsCounter = ({ reps, range, tempo, status }: RepsCounterProps) => {
  const isGood = status === 'Good' || status === 'Excellent';

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.label}>LIVE REPS</Text>
          <Text style={styles.reps}>{reps}</Text>
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.attributesRow}>
            <View style={styles.attributeBox}>
              <Text style={styles.attributeLabel}>RANGE</Text>
              <Text style={styles.attributeValue}>{range}%</Text>
            </View>
            <View style={styles.attributeBox}>
              <Text style={styles.attributeLabel}>TEMPO</Text>
              <Text style={[styles.attributeValue, { color: Colors.primary }]}>{tempo}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, isGood ? styles.statusGood : styles.statusPoor]}>
            <View style={[styles.statusDot, isGood ? styles.dotGood : styles.dotPoor]} />
            <Text style={[styles.statusText, isGood ? styles.textGood : styles.textPoor]}>
              STATUS {status.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 20,
    marginBottom: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  reps: {
    color: Colors.primary,
    fontSize: 56,
    fontWeight: '700',
    lineHeight: 60,
  },
  statsContainer: {
    alignItems: 'flex-end',
    gap: 12,
  },
  attributesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  attributeBox: {
    backgroundColor: Colors.surfaceAlt,
    borderColor: Colors.border,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  attributeLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  attributeValue: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    gap: 6,
  },
  statusGood: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  statusPoor: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotGood: { backgroundColor: Colors.success },
  dotPoor: { backgroundColor: Colors.danger },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  textGood: { color: Colors.success },
  textPoor: { color: Colors.danger },
});
