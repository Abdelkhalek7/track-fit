import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { VolumeDataPoint } from '../../types/activity.types';
import { Colors } from '../../constants/colors';

interface VolumeBarChartProps {
  data: VolumeDataPoint[];
  totalVolume: number;
}

export const VolumeBarChart = ({ data, totalVolume }: VolumeBarChartProps) => {
  const maxVolume = Math.max(...data.map(d => d.volumeKg), 4000); // 4000 limit mock

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.label}>Lifting Volume</Text>
          <View style={styles.valRow}>
            <Text style={styles.heroNum}>{totalVolume.toLocaleString()}</Text>
            <Text style={styles.unit}>kg</Text>
          </View>
        </View>
        <View style={styles.badge}>
          <MaterialIcons name="arrow-drop-up" size={16} color={Colors.tertiary} />
          <Text style={styles.badgeText}>8%</Text>
        </View>
      </View>

      <View style={styles.chartArea}>
        {data.map((point, index) => {
          const mainHeight = `${(point.volumeKg / maxVolume) * 100}%`;
          const secondaryHeight = `${(point.volumeKg / maxVolume) * 60}%`;

          return (
            <View key={index} style={styles.barGroup}>
              <View style={[styles.barSecondary, { height: secondaryHeight } as any]} />
              <View style={[styles.barPrimary, { height: mainHeight } as any]} />
            </View>
          );
        })}
      </View>

      <View style={styles.xLabels}>
        {data.map((point, i) => (
          <Text key={i} style={styles.xLabelText}>{point.label}</Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#161B27',
    borderWidth: 1,
    borderColor: '#1E2A3A',
    borderRadius: 12,
    padding: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  label: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter',
    textTransform: 'uppercase',
  },
  valRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 4,
  },
  heroNum: {
    color: Colors.textPrimary,
    fontSize: 48,
    fontFamily: 'Space Grotesk',
    fontWeight: '700',
  },
  unit: {
    color: Colors.textMuted,
    fontSize: 16,
    fontFamily: 'Space Grotesk',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 225, 118, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(74, 225, 118, 0.2)',
  },
  badgeText: {
    color: Colors.tertiary,
    fontWeight: '700',
    fontSize: 14,
    fontFamily: 'Space Grotesk',
  },
  chartArea: {
    height: 160,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 24,
    paddingHorizontal: 8,
  },
  barGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 4,
  },
  barPrimary: {
    width: '45%',
    backgroundColor: Colors.primary,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  barSecondary: {
    width: '45%',
    backgroundColor: '#1c2b3c',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  xLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1E2A3A',
    marginTop: 8,
  },
  xLabelText: {
    color: Colors.textMuted,
    fontSize: 10,
    fontFamily: 'Space Grotesk',
  },
});
