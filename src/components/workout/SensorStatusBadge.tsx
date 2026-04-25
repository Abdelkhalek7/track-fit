import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface SensorStatusProps {
  connected: boolean;
  deviceName?: string | null;
}

export const SensorStatusBadge = ({ connected, deviceName }: SensorStatusProps) => {
  return (
    <View style={styles.container}>
      <View style={[styles.dot, connected ? styles.connectedDot : styles.disconnectedDot]} />
      <Text style={styles.text}>
        {connected ? (deviceName ? `Connected to ${deviceName}` : 'Connected to Sensor') : 'No Sensor'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  connectedDot: {
    backgroundColor: Colors.success,
  },
  disconnectedDot: {
    backgroundColor: Colors.textMuted,
  },
  text: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
});
