import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { WorkoutSession } from '../../types/activity.types';
import { Colors } from '../../constants/colors';

interface WorkoutHistoryRowProps {
  session: WorkoutSession;
  onPress: () => void;
}

export const WorkoutHistoryRow = ({ session, onPress }: WorkoutHistoryRowProps) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.left}>
        <View style={styles.iconBox}>
          <MaterialIcons
            name={session.typeIcon || 'fitness-center'}
            size={20}
            color={Colors.textPrimary}
          />
        </View>
        <View style={styles.textStack}>
          <Text style={styles.title}>{session.primaryExercise}</Text>
          <Text style={styles.subtext}>{session.date}</Text>
        </View>
      </View>

      <View style={styles.right}>
        <Text style={styles.duration}>{session.durationMinutes} min</Text>
        {session.totalVolumeKg > 0 && (
          <Text style={styles.volume}>{session.totalVolumeKg.toLocaleString()} kg</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#161B27',
    borderWidth: 1,
    borderColor: '#1E2A3A',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textStack: {
    flexDirection: 'column',
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: 'Inter',
    fontWeight: '600',
  },
  subtext: {
    color: Colors.textMuted,
    fontSize: 14,
    fontFamily: 'Inter',
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  duration: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: 'Space Grotesk',
  },
  volume: {
    color: Colors.primary,
    fontSize: 12,
    fontFamily: 'Space Grotesk',
    marginTop: 2,
  },
});
