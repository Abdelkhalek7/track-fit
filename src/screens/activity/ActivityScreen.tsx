import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { setRange } from '../../store/slices/activitySlice';
import { TimeRangeSelector } from '../../components/activity/TimeRangeSelector';
import { VolumeBarChart } from '../../components/activity/VolumeBarChart';
import { StatsSummaryRow } from '../../components/activity/StatsSummaryRow';
import { ExerciseProgressCard } from '../../components/activity/ExerciseProgressCard';
import { PRCard } from '../../components/activity/PRCard';
import { WorkoutHistoryRow } from '../../components/activity/WorkoutHistoryRow';
import { Colors } from '../../constants/colors';
import { useNavigation } from '@react-navigation/native';

export const ActivityScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();

  const { overview, selectedRange } = useSelector((state: RootState) => state.activity);

  if (!overview) return null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <Text style={styles.title}>Activity</Text>
          <TimeRangeSelector
            selected={selectedRange}
            onChange={(r) => dispatch(setRange(r))}
          />
        </View>

        <View style={styles.section}>
          <VolumeBarChart data={overview.volumeByDay} totalVolume={overview.totalVolumeKg} />
        </View>

        <View style={styles.section}>
          <StatsSummaryRow
            totalSessions={overview.stats.totalSessions}
            avgVolumeKg={overview.stats.avgVolumeKg}
            currentStreak={overview.stats.currentStreak}
          />
        </View>

        <View style={styles.grid}>
          <View style={styles.half}>
            <ExerciseProgressCard
              progressions={overview.exerciseProgressions}
              onPressExercise={(id) => navigation.navigate('ExerciseProgress', { exerciseId: id })}
            />
          </View>
          <View style={styles.half}>
            <PRCard records={overview.personalRecords} />
          </View>
        </View>

        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Recent Sessions</Text>
          {overview.recentSessions.map(session => (
            <WorkoutHistoryRow
              key={session.id}
              session={session}
              onPress={() => {}}
            />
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
  container: {
    padding: 16,
    paddingBottom: 80, // For bottom tab
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Space Grotesk',
  },
  section: {
    marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  half: {
    flexBasis: '100%', // Mobile stacks them, tablet uses flex 1 ideally. We keep it 100% for phone width standard matching the design grid
  },
  historySection: {
    marginTop: 8,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontFamily: 'Space Grotesk',
    fontWeight: '600',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E2A3A',
    paddingBottom: 8,
  },
});
