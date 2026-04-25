import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

export const ProgressOverviewCard = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>SESSION OVERVIEW</Text>

      <View style={styles.itemContainer}>
        <View style={styles.circle}>
          <Text style={styles.circleText}>✓</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.exerciseName}>Bench Press</Text>
          <Text style={styles.exerciseDetail}>4 Sets • 8-10 Reps</Text>
        </View>
      </View>

      <View style={[styles.itemContainer, styles.activeItem]}>
        <View style={styles.activeIndicator} />
        <View style={styles.circleActive}>
          <Text style={styles.circleTextActive}>2</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.exerciseName}>Dumbbell Curl</Text>
          <Text style={[styles.exerciseDetail, styles.textPrimary]}>Set 2 in progress</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    gap: 12,
  },
  title: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.2,
    paddingHorizontal: 4,
  },
  itemContainer: {
    backgroundColor: Colors.surface,
    borderColor: 'rgba(30, 42, 58, 0.5)',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activeItem: {
    borderColor: 'rgba(77, 142, 255, 0.3)',
    position: 'relative',
    overflow: 'hidden',
  },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: Colors.primary,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: Colors.border,
    borderWidth: 1,
  },
  circleActive: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: 'rgba(77, 142, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'rgba(77, 142, 255, 0.5)',
    borderWidth: 1,
    marginLeft: 8, // since activeIndicator pushes it visually
  },
  circleText: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  circleTextActive: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  textContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  exerciseName: {
    color: Colors.textPrimary,
    fontSize: 14,
  },
  exerciseDetail: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  textPrimary: {
    color: Colors.primary,
  },
});
