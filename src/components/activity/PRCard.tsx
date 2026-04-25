import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { PersonalRecord } from '../../types/activity.types';
import { Colors } from '../../constants/colors';

interface PRCardProps {
  records: PersonalRecord[];
}

export const PRCard = ({ records }: PRCardProps) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>PERSONAL RECORDS</Text>
        <MaterialIcons name="emoji-events" size={18} color={Colors.primary} />
      </View>

      <View style={styles.list}>
        {records.map((pr, index) => (
          <View key={index} style={styles.row}>
            <View style={styles.iconBox}>
              <MaterialIcons name="fitness-center" size={16} color={Colors.tertiary} />
            </View>
            <View style={styles.content}>
              <Text style={styles.exerciseName}>{pr.exercise}</Text>
              <Text style={styles.weight}>{pr.weightKg}kg</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#161B27',
    borderWidth: 1,
    borderColor: '#1E2A3A',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E2A3A',
    marginBottom: 16,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontFamily: 'Inter',
    fontWeight: '600',
    letterSpacing: 1,
  },
  list: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: '#1c2b3c',
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: 'Inter',
  },
  weight: {
    color: Colors.primary,
    fontSize: 14,
    fontFamily: 'Space Grotesk',
    fontWeight: '700',
  },
});
