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

  const { overview: mockOverview, selectedRange } = useSelector((state: RootState) => state.activity);
  const workoutHistory = useSelector((state: RootState) => state.activeWorkout.workoutHistory);

  // Helper: Format ISO date string into beautiful relative or calendar representation
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      
      const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
      
      if (date.toDateString() === today.toDateString()) {
        return `Today, ${timeStr}`;
      } else if (date.toDateString() === yesterday.toDateString()) {
        return `Yesterday, ${timeStr}`;
      } else {
        const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
        return `${date.toLocaleDateString([], options)}, ${timeStr}`;
      }
    } catch {
      return dateStr;
    }
  };

  // Helper: Calculate total volume for a single session
  const calculateSessionVolume = (session: any): number => {
    return session.exercises.reduce((totalVol: number, ex: any) => {
      const exVol = ex.sets.reduce((setVol: number, set: any) => {
        if (set.isCompleted && set.weight && set.reps) {
          return setVol + (set.weight * set.reps);
        }
        return setVol;
      }, 0);
      return totalVol + exVol;
    }, 0);
  };

  // Helper: Compute current consecutive active training days streak
  const calculateStreak = (history: any[]): number => {
    if (history.length === 0) return 0;
    const dates = history.map(h => new Date(h.startTime || h.date).toDateString());
    const uniqueDates = Array.from(new Set(dates)).map(d => new Date(d));
    
    // Sort descending (most recent first)
    uniqueDates.sort((a, b) => b.getTime() - a.getTime());
    
    let streak = 0;
    let today = new Date();
    today.setHours(0,0,0,0);
    
    const firstWorkoutDate = uniqueDates[0];
    if (!firstWorkoutDate) return 0;
    
    const diffTime = Math.abs(today.getTime() - firstWorkoutDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 1) {
      return 0; // Streak is broken (last workout was over 1 day ago)
    }
    
    let currentIdx = 0;
    let checkDate = new Date(firstWorkoutDate);
    
    while (currentIdx < uniqueDates.length) {
      const wDate = uniqueDates[currentIdx];
      const diff = Math.abs(checkDate.getTime() - wDate.getTime());
      const diffD = Math.round(diff / (1000 * 60 * 60 * 24));
      
      if (diffD === 0) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
        currentIdx++;
      } else if (diffD === 1) {
        streak++;
        checkDate = new Date(wDate);
        checkDate.setDate(checkDate.getDate() - 1);
        currentIdx++;
      } else {
        break;
      }
    }
    return streak;
  };

  // Compute stats dynamically if the user has completed workouts
  const hasWorkouts = workoutHistory && workoutHistory.length > 0;
  
  const overview = React.useMemo(() => {
    if (!hasWorkouts) return mockOverview;

    const totalVolumeKg = workoutHistory.reduce((sum, s) => sum + calculateSessionVolume(s), 0);
    const totalSessions = workoutHistory.length;
    const avgVolumeKg = totalSessions > 0 ? Math.round(totalVolumeKg / totalSessions) : 0;
    const currentStreak = calculateStreak(workoutHistory);

    // Map last 4 workouts to visual volume bar chart
    const last4 = [...workoutHistory].slice(0, 4).reverse();
    const volumeByDay = last4.map(s => {
      const date = new Date(s.startTime || s.date);
      const label = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      return {
        label,
        volumeKg: calculateSessionVolume(s)
      };
    });
    while (volumeByDay.length < 4) {
      volumeByDay.unshift({ label: '-', volumeKg: 0 });
    }

    // Map and extract dynamic Personal Records (PRs)
    const prs: { [key: string]: { weight: number; reps: number; date: string } } = {};
    workoutHistory.forEach(s => {
      const dateStr = new Date(s.startTime || s.date).toLocaleDateString([], { month: 'short', day: 'numeric' });
      s.exercises.forEach((ex: any) => {
        ex.sets.forEach((set: any) => {
          if (set.isCompleted && set.weight && set.reps) {
            const existing = prs[ex.name];
            if (!existing || set.weight > existing.weight) {
              prs[ex.name] = {
                weight: set.weight,
                reps: set.reps,
                date: dateStr
              };
            }
          }
        });
      });
    });
    const personalRecords = Object.entries(prs).map(([name, data], idx) => ({
      id: `pr_${idx}`,
      exercise: name,
      exerciseId: name.toLowerCase().replace(/\s+/g, '_'),
      weightKg: data.weight,
      reps: data.reps,
      achievedAt: data.date
    })).slice(0, 3);

    // Map and extract exercise progressions
    const progressions: { [key: string]: { date: string; weightKg: number; reps: number; sets: number }[] } = {};
    [...workoutHistory].reverse().forEach(s => {
      const dateStr = new Date(s.startTime || s.date).toLocaleDateString([], { month: 'short', day: 'numeric' });
      s.exercises.forEach((ex: any) => {
        const completedSets = ex.sets.filter((st: any) => st.isCompleted && st.weight && st.reps);
        if (completedSets.length > 0) {
          const maxSet = completedSets.reduce((max: any, curr: any) => curr.weight > max.weight ? curr : max, completedSets[0]);
          if (!progressions[ex.name]) {
            progressions[ex.name] = [];
          }
          progressions[ex.name].push({
            date: dateStr,
            weightKg: maxSet.weight,
            reps: maxSet.reps,
            sets: completedSets.length
          });
        }
      });
    });
    const exerciseProgressions = Object.entries(progressions).map(([name, sessions]) => {
      let percentChange = 0;
      let trend: 'improving' | 'plateau' | 'declining' = 'plateau';
      if (sessions.length > 1) {
        const first = sessions[0].weightKg;
        const last = sessions[sessions.length - 1].weightKg;
        if (first > 0) {
          percentChange = Math.round(((last - first) / first) * 100);
        }
        if (percentChange > 0) trend = 'improving';
        else if (percentChange < 0) trend = 'declining';
      }
      return {
        exercise: name,
        exerciseId: name.toLowerCase().replace(/\s+/g, '_'),
        trend,
        percentChange: Math.abs(percentChange),
        sessions: sessions.slice(-3)
      };
    }).slice(0, 2);

    // Map standard logged workouts to visual row models
    const recentSessions = workoutHistory.map(s => {
      const durationMinutes = Math.max(1, Math.round(s.durationSeconds / 60));
      const totalVolumeKg = calculateSessionVolume(s);
      const exercises = s.exercises.map(e => e.name);
      return {
        id: s.id,
        date: formatDate(s.startTime || s.date),
        exercises,
        totalVolumeKg,
        durationMinutes,
        primaryExercise: s.groupLabel || 'Workout',
        typeIcon: 'fitness-center' as const
      };
    });

    return {
      range: selectedRange,
      totalVolumeKg,
      volumeByDay,
      exerciseProgressions,
      personalRecords,
      recentSessions,
      stats: {
        totalSessions,
        avgVolumeKg: avgVolumeKg / 1000, // format in units shown as "K" on the dashboard UI card
        currentStreak,
        longestStreak: Math.max(currentStreak, mockOverview?.stats.longestStreak || 14)
      }
    };
  }, [hasWorkouts, workoutHistory, selectedRange, mockOverview]);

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
              session={session as any}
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
