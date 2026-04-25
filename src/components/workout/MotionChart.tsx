import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface MotionChartProps {
  data: number[];
  isLive: boolean;
  repMarkers: number[];
}

export const MotionChart = ({ data, isLive, repMarkers }: MotionChartProps) => {
  return (
    <View style={styles.container}>
      {/* Horizontal Grids */}
      <View style={styles.gridLines}>
        <View style={styles.gridLine} />
        <View style={styles.gridLine} />
        <View style={styles.gridLine} />
      </View>

      {/* Mock Chart Area */}
      <View style={styles.chartArea}>
        {data.length === 0 ? (
          <Text style={styles.placeholderText}>Awaiting Sensor Data...</Text>
        ) : (
          <View style={styles.mockLine}>
            {/* Draw a CSS mock representing activity */}
          </View>
        )}
      </View>

      {!isLive && (
        <View style={styles.xAxis}>
          <Text style={styles.axisLabel}>Start</Text>
          <Text style={styles.axisLabel}>End</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 120,
    width: '100%',
    backgroundColor: Colors.transparent,
    position: 'relative',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  gridLines: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    opacity: 0.1,
  },
  gridLine: {
    width: '100%',
    height: 1,
    backgroundColor: Colors.textMuted,
  },
  chartArea: {
    height: '100%',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  mockLine: {
    height: 2,
    width: '100%',
    backgroundColor: Colors.chartBlue,
    opacity: 0.5,
  },
  xAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  axisLabel: {
    color: Colors.textMuted,
    fontSize: 10,
  },
});
