import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, StatusBar, Dimensions, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { LoggedExercise } from '../../types/logging.types';

const { width } = Dimensions.get('window');

export const WorkoutSummaryScreen = ({ navigation }: any) => {
  const history = useSelector((state: RootState) => state.activeWorkout.workoutHistory);
  const lastWorkout = history[history.length - 1];

  const totalVolume = useMemo(() => {
    if (!lastWorkout) return 0;
    let vol = 0;
    lastWorkout.exercises.forEach((ex: LoggedExercise) => {
      ex.sets.forEach(set => {
        if (set.isCompleted && set.weight && set.reps) {
          vol += (set.weight * set.reps);
        }
      });
    });
    return vol;
  }, [lastWorkout]);
  
  const durationStr = useMemo(() => {
    if (!lastWorkout || !lastWorkout.startTime || !lastWorkout.endTime) return '0 mins';
    const start = new Date(lastWorkout.startTime).getTime();
    const end = new Date(lastWorkout.endTime).getTime();
    const diff = end - start;
    if (diff < 0) return '0 mins';
    const mins = Math.floor(diff / 60000);
    return `${mins} mins`;
  }, [lastWorkout]);

  if (!lastWorkout) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.title}>No data found</Text>
        <TouchableOpacity style={styles.homeBtn} onPress={() => navigation.navigate('DailyDashboard')}>
          <Text style={styles.homeText}>Back to Dashboard</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#1a1a1a', '#2d2d2d']}
        style={styles.background}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.celebrationHeader}>
          <View style={styles.checkBadge}>
            <Ionicons name="checkmark" size={40} color="white" />
          </View>
          <Text style={styles.title}>Workout Complete!</Text>
          <Text style={styles.subtitle}>
            You crushed <Text style={styles.highlight}>{lastWorkout.groupLabel}</Text> today.
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(77,142,255,0.1)' }]}>
              <Ionicons name="time" size={24} color="#4d8eff" />
            </View>
            <Text style={styles.statValue}>{durationStr}</Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>

          <View style={styles.statBox}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(76,175,80,0.1)' }]}>
              <Ionicons name="barbell" size={24} color="#4CAF50" />
            </View>
            <Text style={styles.statValue}>{totalVolume.toLocaleString()}</Text>
            <Text style={styles.statLabel}>lbs Lifted</Text>
          </View>

          <View style={styles.statBox}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,152,0,0.1)' }]}>
              <Ionicons name="trophy" size={24} color="#FF9800" />
            </View>
            <Text style={styles.statValue}>2</Text>
            <Text style={styles.statLabel}>New PRs</Text>
          </View>
        </View>

        <View style={styles.breakdownCard}>
          <Text style={styles.breakdownTitle}>Exercise Summary</Text>
          {lastWorkout.exercises.map((ex: LoggedExercise, idx: number) => {
             const completedSets = ex.sets.filter(s => s.isCompleted).length;
             if (completedSets === 0) return null;
             return (
               <View key={idx} style={styles.breakdownRow}>
                 <Text style={styles.exerciseName}>{ex.name}</Text>
                 <Text style={styles.setsInfo}>{completedSets} sets completed</Text>
               </View>
             );
          })}
        </View>

        <View style={styles.footer}>
           <TouchableOpacity 
            style={styles.homeBtn}
            onPress={() => navigation.navigate('DailyDashboard')}
          >
            <LinearGradient
              colors={['#4d8eff', '#3b7de5']}
              style={styles.homeGradient}
            >
              <Text style={styles.homeText}>Continue</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.shareBtn}>
            <Ionicons name="share-social-outline" size={20} color="#666" />
            <Text style={styles.shareText}>Share Progress</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a1a' },
  background: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  scrollContent: { padding: 24, paddingBottom: 40 },
  celebrationHeader: { alignItems: 'center', marginVertical: 30 },
  checkBadge: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    backgroundColor: '#4CAF50', 
    justifyContent: 'center', 
    alignItems: 'center',
    marginBottom: 20,
    elevation: 8,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  title: { fontSize: 32, fontWeight: '800', color: 'white', textAlign: 'center', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#aaa', textAlign: 'center', lineHeight: 24 },
  highlight: { color: 'white', fontWeight: 'bold' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  statBox: { 
    width: (width - 68) / 3, 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 16, 
    padding: 16, 
    alignItems: 'center' 
  },
  iconCircle: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 18, fontWeight: '800', color: 'white', marginBottom: 4 },
  statLabel: { fontSize: 11, color: '#888', fontWeight: '600', textTransform: 'uppercase' },
  breakdownCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 20, marginBottom: 40 },
  breakdownTitle: { fontSize: 18, fontWeight: '700', color: 'white', marginBottom: 15 },
  breakdownRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  exerciseName: { fontSize: 15, color: '#eee', fontWeight: '500' },
  setsInfo: { fontSize: 13, color: '#888' },
  footer: { gap: 15 },
  homeBtn: { borderRadius: 16, overflow: 'hidden' },
  homeGradient: { paddingVertical: 18, alignItems: 'center' },
  homeText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  shareBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
    paddingVertical: 12,
  },
  shareText: { color: '#666', fontSize: 14, fontWeight: '600', marginLeft: 8 },
});

