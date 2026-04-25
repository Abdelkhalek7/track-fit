import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface StatsSummaryRowProps {
  totalSessions: number;
  avgVolumeKg: number;
  currentStreak: number;
}

export const StatsSummaryRow = ({ totalSessions, avgVolumeKg, currentStreak }: StatsSummaryRowProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Sessions</Text>
        <Text style={styles.val}>{totalSessions}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Avg Vol</Text>
        <Text style={styles.val}>{avgVolumeKg}<Text style={styles.kText}>k</Text></Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Streak</Text>
        <View style={styles.streakRow}>
          <Text style={styles.val}>{currentStreak}</Text>
          <Text style={styles.flame}>🔥</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 24,
  },
  card: {
    flex: 1,
    backgroundColor: '#161B27',
    borderWidth: 1,
    borderColor: '#1E2A3A',
    borderRadius: 12,
    padding: 16,
    alignItems: 'flex-start',
  },
  label: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  val: {
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: 'Space Grotesk',
  },
  kText: {
    fontSize: 16,
    color: Colors.textMuted,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  flame: {
    fontSize: 18,
  },
});
