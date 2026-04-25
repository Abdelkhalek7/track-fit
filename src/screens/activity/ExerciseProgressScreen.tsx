import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { Colors } from '../../constants/colors';

export const ExerciseProgressScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const exerciseId = route.params?.exerciseId;

  const exercise = useSelector((state: RootState) =>
    state.activity.overview?.exerciseProgressions.find(e => e.exerciseId === exerciseId)
  );

  const pr = useSelector((state: RootState) =>
    state.activity.overview?.personalRecords.find(p => p.exerciseId === exerciseId)
  );

  if (!exercise) return <SafeAreaView style={styles.safeArea} />

  const maxWeight = Math.max(...exercise.sessions.map(s => s.weightKg), 1);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{exercise.exercise} Progress</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {pr && (
          <View style={styles.prBanner}>
            <Text style={styles.prText}>Personal Best: {pr.weightKg} kg × {pr.reps} reps</Text>
            <Text style={styles.trophy}>🏆</Text>
          </View>
        )}

        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>Weight Over Time</Text>
          <View style={styles.chartMockArea}>
            {exercise.sessions.map((session, i) => {
              const height = `${(session.weightKg / maxWeight) * 100}%`;
              return (
                <View key={i} style={styles.chartCol}>
                  <View style={styles.lineArea}>
                    <View style={[styles.dot, { bottom: height } as any]} />
                  </View>
                  <Text style={styles.xLabel}>{session.date}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <Text style={styles.historyTitle}>Session History</Text>
        <View style={styles.historyList}>
          {exercise.sessions.slice().reverse().map((session, i) => (
            <View key={i} style={styles.historyRow}>
              <Text style={styles.histDate}>{session.date}</Text>
              <Text style={styles.histStats}>{session.weightKg} kg × {session.reps} reps × {session.sets} sets</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    padding: 8,
    marginRight: 8,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Space Grotesk',
  },
  content: {
    padding: 16,
  },
  prBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 179, 173, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 173, 0.3)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  prText: {
    color: Colors.secondary,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Inter',
  },
  trophy: {
    fontSize: 20,
  },
  chartCard: {
    backgroundColor: '#161B27',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
  },
  cardTitle: {
    color: Colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 24,
  },
  chartMockArea: {
    height: 180,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'stretch',
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  chartCol: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    position: 'relative',
  },
  lineArea: {
    flex: 1,
    width: '100%',
    position: 'relative',
  },
  dot: {
    position: 'absolute',
    left: '50%',
    marginLeft: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primaryContainer || Colors.primary,
    borderWidth: 2,
    borderColor: '#161B27',
  },
  xLabel: {
    position: 'absolute',
    bottom: -24,
    color: Colors.textMuted,
    fontSize: 10,
    fontFamily: 'Inter',
  },
  historyTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontFamily: 'Space Grotesk',
    fontWeight: '600',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E2A3A',
    paddingBottom: 8,
  },
  historyList: {
    backgroundColor: '#161B27',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(30, 42, 58, 0.5)',
  },
  histDate: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  histStats: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
});
