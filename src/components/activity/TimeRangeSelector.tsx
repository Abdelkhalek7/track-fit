import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface TimeRangeSelectorProps {
  selected: '4W' | '1M' | '3M' | '1Y';
  onChange: (range: '4W' | '1M' | '3M' | '1Y') => void;
}

const RANGES: ('4W' | '1M' | '3M' | '1Y')[] = ['4W', '1M', '3M', '1Y'];

export const TimeRangeSelector = ({ selected, onChange }: TimeRangeSelectorProps) => {
  return (
    <View style={styles.container}>
      {RANGES.map((r) => (
        <TouchableOpacity
          key={r}
          onPress={() => onChange(r)}
          style={[styles.pill, selected === r && styles.pillActive]}
        >
          <Text style={[styles.text, selected === r && styles.textActive]}>{r}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#1c2b3c', // surface-container-high
    borderRadius: 24,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillActive: {
    backgroundColor: Colors.primaryContainer || Colors.primary,
  },
  text: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  textActive: {
    color: '#00285d', // on-primary-container
  },
});
