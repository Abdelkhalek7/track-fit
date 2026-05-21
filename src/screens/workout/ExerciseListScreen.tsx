import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { LoggedExercise } from '../../types/logging.types';
import { Colors } from '../../constants/colors';

export const ExerciseListScreen = ({ navigation }: any) => {
  const session = useSelector((state: RootState) => state.activeWorkout.currentSession);
  const history = useSelector((state: RootState) => state.activeWorkout.workoutHistory);

  // Build a lookup of last performance per exercise name
  const lastPerformance = useMemo(() => {
    const map: Record<string, { weight: number; reps: number; sets: number }> = {};
    for (let i = history.length - 1; i >= 0; i--) {
      for (const ex of history[i].exercises) {
        if (!map[ex.name]) {
          const completed = ex.sets.filter((s) => s.isCompleted && s.weight && s.reps);
          if (completed.length > 0) {
            const best = completed.reduce((a, b) =>
              (a.weight! * a.reps!) > (b.weight! * b.reps!) ? a : b
            );
            map[ex.name] = {
              weight: best.weight!,
              reps: best.reps!,
              sets: completed.length,
            };
          }
        }
      }
    }
    return map;
  }, [history]);

  const completedCount = useMemo(() => {
    if (!session) return 0;
    return session.exercises.filter((ex) =>
      ex.sets.every((s) => s.isCompleted)
    ).length;
  }, [session]);

  if (!session) return null;

  const renderExercise = ({ item, index }: { item: LoggedExercise; index: number }) => {
    const prev = lastPerformance[item.name];
    const completedSets = item.sets.filter((s) => s.isCompleted).length;
    const allDone = completedSets === item.sets.length;

    return (
      <TouchableOpacity
        style={[styles.card, allDone && styles.cardDone]}
        activeOpacity={0.75}
        onPress={() => navigation.navigate('ExerciseDetail', { exerciseId: item.id })}
      >
        <View style={[styles.indexBadge, allDone && styles.indexBadgeDone]}>
          {allDone ? (
            <Ionicons name="checkmark" size={16} color="#fff" />
          ) : (
            <Text style={styles.indexText}>{index + 1}</Text>
          )}
        </View>

        <View style={styles.cardContent}>
          <Text style={[styles.exerciseName, allDone && styles.exerciseNameDone]}>
            {item.name}
          </Text>
          <Text style={styles.exerciseMeta}>
            {item.sets.length} sets
            {prev ? ` · Last: ${prev.weight} lbs × ${prev.reps}` : ' · First time'}
          </Text>
          {prev && (
            <View style={styles.progressRow}>
              <MaterialCommunityIcons name="trending-up" size={12} color={Colors.success} />
              <Text style={styles.progressText}>
                Suggested: {prev.weight + 2.5} lbs × {prev.reps}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.setsProgress}>
          <Text style={styles.setsProgressText}>
            {completedSets}/{item.sets.length}
          </Text>
          <Text style={styles.setsProgressLabel}>sets</Text>
        </View>

        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{session.groupLabel}</Text>
          <Text style={styles.headerSub}>
            {completedCount}/{session.exercises.length} exercises done
          </Text>
        </View>
        <TouchableOpacity
          style={styles.finishBtn}
          onPress={() => navigation.navigate('ActiveWorkout')}
        >
          <Text style={styles.finishText}>Finish</Text>
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      <View style={styles.progressBarTrack}>
        <View
          style={[
            styles.progressBarFill,
            {
              width: `${Math.round(
                (completedCount / Math.max(session.exercises.length, 1)) * 100,
              )}%`,
            },
          ]}
        />
      </View>

      <FlatList
        data={session.exercises}
        keyExtractor={(item) => item.id}
        renderItem={renderExercise}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  backBtn: { padding: 4 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  headerSub: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  finishBtn: {
    backgroundColor: Colors.success + '22',
    borderWidth: 1,
    borderColor: Colors.success + '55',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  finishText: { color: Colors.success, fontWeight: '700', fontSize: 13 },
  progressBarTrack: {
    height: 3,
    backgroundColor: Colors.border,
  },
  progressBarFill: {
    height: 3,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  list: { padding: 16, paddingBottom: 40 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  cardDone: {
    borderColor: Colors.success + '44',
    backgroundColor: Colors.success + '0A',
  },
  indexBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.primary + '22',
    justifyContent: 'center',
    alignItems: 'center',
  },
  indexBadgeDone: {
    backgroundColor: Colors.success,
  },
  indexText: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  cardContent: { flex: 1 },
  exerciseName: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 3,
  },
  exerciseNameDone: { color: Colors.textSecondary },
  exerciseMeta: { color: Colors.textMuted, fontSize: 12 },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  progressText: { color: Colors.success, fontSize: 11, fontWeight: '500' },
  setsProgress: { alignItems: 'center' },
  setsProgressText: {
    color: Colors.textPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  setsProgressLabel: { color: Colors.textMuted, fontSize: 10 },
});
