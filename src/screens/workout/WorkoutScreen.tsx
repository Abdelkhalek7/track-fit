import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { SplitOnboardingFlow } from '../../features/onboarding/split/screens/SplitOnboardingFlow';
import { useSplitOnboardingStore } from '../../features/onboarding/split/store/splitOnboardingStore';
import {
  PersistedUserConfig,
  UserSplit,
  WorkoutGroup,
} from '../../features/onboarding/split/types/splitOnboarding.types';
import { useDailyLogStore } from '../../store/dailyLogStore';
import { DailyLoggedExercise } from '../../types/dailyLog.types';
import { todayString, shiftDate, formatDateLabel } from '../../utils/dateUtils';

const USER_CONFIG_KEY = '@fit_app/user_split';

type WorkoutHomeNav = NativeStackNavigationProp<{
  ExerciseDetail: { date: string; exerciseId: string };
  SensorLab: undefined;
}>;

const GROUP_COLORS = ['#4d8eff', '#22C55E', '#F59E0B', '#EF4444', '#A855F7', '#06B6D4'];
const getGroupColor = (idx: number) => GROUP_COLORS[idx % GROUP_COLORS.length];

function getGroupIcon(label: string): string {
  const l = label.toLowerCase();
  if (l.includes('push')) return 'arm-flex';
  if (l.includes('pull')) return 'weight-lifter';
  if (l.includes('leg')) return 'run';
  if (l.includes('upper')) return 'human-handsup';
  if (l.includes('lower')) return 'human-male';
  if (l.includes('chest')) return 'human-male';
  if (l.includes('back')) return 'weight-lifter';
  if (l.includes('full')) return 'dumbbell';
  return 'dumbbell';
}

export const WorkoutScreen = () => {
  const navigation = useNavigation<WorkoutHomeNav>();
  const insets = useSafeAreaInsets();

  // Date navigator state
  const [selectedDate, setSelectedDate] = useState(todayString());
  const today = todayString();
  const isToday = selectedDate === today;
  const isFuture = selectedDate > today;

  // Onboarding + split state
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [activeSplit, setActiveSplit] = useState<UserSplit | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const currentStep = useSplitOnboardingStore((s) => s.currentStep);

  // Daily log store
  const { logs, isLoaded, loadLogs, createLog } = useDailyLogStore();
  const currentLog = logs[selectedDate];

  // Load everything on focus so data stays fresh
  useFocusEffect(
    useCallback(() => {
      let active = true;
      const load = async () => {
        await loadLogs();
        try {
          const raw = await AsyncStorage.getItem(USER_CONFIG_KEY);
          if (raw && active) {
            const config = JSON.parse(raw) as PersistedUserConfig;
            setIsOnboardingComplete(config.splitOnboardingComplete);
            if (config.activeSplitId) {
              const split = config.splits.find((s) => s.id === config.activeSplitId) ?? null;
              setActiveSplit(split);
            }
          }
        } catch (_) {}
        if (active) setIsLoading(false);
      };
      load();
      return () => { active = false; };
    }, [currentStep]),
  );

  const handleSelectGroup = async (group: WorkoutGroup) => {
    await createLog(selectedDate, group);
  };

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (isLoading || !isLoaded) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  // ─── Onboarding gate ──────────────────────────────────────────────────────
  if (!isOnboardingComplete && currentStep > -1) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <SplitOnboardingFlow />
      </SafeAreaView>
    );
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────
  const groups = activeSplit?.workoutGroups ?? [];
  const dateLabel = formatDateLabel(selectedDate);

  const prevDate = () => setSelectedDate((d) => shiftDate(d, -1));
  const nextDate = () => {
    if (!isToday) setSelectedDate((d) => shiftDate(d, 1));
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>

      {/* ── Date Navigator ── */}
      <View style={styles.dateNav}>
        <TouchableOpacity style={styles.arrowBtn} onPress={prevDate} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="chevron-back" size={22} color={Colors.primary} />
        </TouchableOpacity>

        <View style={styles.dateLabelContainer}>
          <Text style={styles.dateLabelText}>{dateLabel}</Text>
          {!isToday && (
            <TouchableOpacity onPress={() => setSelectedDate(today)}>
              <Text style={styles.jumpToToday}>Jump to Today</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.dateActions}>
          <TouchableOpacity
            accessibilityLabel="Open Sensor Lab"
            style={styles.arrowBtn}
            onPress={() => navigation.navigate('SensorLab')}
          >
            <MaterialCommunityIcons name="motion-sensor" size={20} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.arrowBtn, isToday && styles.arrowBtnDisabled]}
            onPress={nextDate}
            disabled={isToday}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="chevron-forward" size={22} color={isToday ? Colors.textMuted : Colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Body ── */}
      {isFuture ? (
        // Future dates — not allowed
        <View style={styles.center}>
          <MaterialCommunityIcons name="calendar-clock" size={52} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>Future date</Text>
          <Text style={styles.emptySub}>You can&apos;t log workouts for future dates.</Text>
        </View>

      ) : currentLog ? (
        // ─── Exercise list (group already selected for this day) ─────────────
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {/* Group label header */}
          <View style={styles.groupHeader}>
            <MaterialCommunityIcons
              name={getGroupIcon(currentLog.groupLabel) as any}
              size={20}
              color={Colors.primary}
            />
            <Text style={styles.groupHeaderLabel}>{currentLog.groupLabel}</Text>
          </View>

          {/* Exercise rows */}
          {currentLog.exercises.map((ex, idx) => (
            <ExerciseRow
              key={ex.id}
              exercise={ex}
              index={idx}
              isEditable={isToday}
              onPress={() =>
                navigation.navigate('ExerciseDetail', { date: selectedDate, exerciseId: ex.id })
              }
            />
          ))}
        </ScrollView>

      ) : isToday ? (
        // ─── Today — no group selected yet: show group picker ────────────────
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.pickPrompt}>Select today&apos;s workout group:</Text>

          {groups.length === 0 ? (
            <View style={styles.center}>
              <MaterialCommunityIcons name="dumbbell" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No workout groups</Text>
              <Text style={styles.emptySub}>Complete onboarding to set up your split.</Text>
            </View>
          ) : (
            groups.map((group, idx) => (
              <GroupCard
                key={group.id}
                group={group}
                color={getGroupColor(idx)}
                icon={getGroupIcon(group.label)}
                onPress={() => handleSelectGroup(group)}
              />
            ))
          )}
        </ScrollView>

      ) : (
        // ─── Past date with no log — rest day ────────────────────────────────
        <View style={styles.center}>
          <MaterialCommunityIcons name="sleep" size={52} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>Rest day</Text>
          <Text style={styles.emptySub}>No workout was logged for this day.</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

// ── Sub-components ──────────────────────────────────────────────────────────

interface GroupCardProps {
  group: WorkoutGroup;
  color: string;
  icon: string;
  onPress: () => void;
}
const GroupCard: React.FC<GroupCardProps> = ({ group, color, icon, onPress }) => (
  <TouchableOpacity style={styles.groupCard} activeOpacity={0.75} onPress={onPress}>
    <View style={[styles.groupCardIcon, { backgroundColor: color + '22' }]}>
      <MaterialCommunityIcons name={icon as any} size={26} color={color} />
    </View>
    <View style={styles.groupCardContent}>
      <Text style={styles.groupCardTitle}>{group.label}</Text>
      <Text style={styles.groupCardSub}>
        {group.exercises.length} exercise{group.exercises.length !== 1 ? 's' : ''}
      </Text>
    </View>
    <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
  </TouchableOpacity>
);

interface ExerciseRowProps {
  exercise: DailyLoggedExercise;
  index: number;
  isEditable: boolean;
  onPress: () => void;
}
const ExerciseRow: React.FC<ExerciseRowProps> = ({ exercise, index, isEditable, onPress }) => {
  const completedSets = exercise.sets.filter((s) => s.isCompleted).length;
  const totalSets = exercise.sets.length;
  const allDone = completedSets === totalSets && totalSets > 0;

  return (
    <TouchableOpacity
      style={[styles.exerciseRow, allDone && styles.exerciseRowDone]}
      activeOpacity={0.75}
      onPress={onPress}
    >
      {/* Number / check badge */}
      <View style={[styles.exBadge, allDone && styles.exBadgeDone]}>
        {allDone ? (
          <Ionicons name="checkmark" size={15} color="#fff" />
        ) : (
          <Text style={styles.exBadgeNum}>{index + 1}</Text>
        )}
      </View>

      <View style={styles.exContent}>
        <Text style={[styles.exName, allDone && styles.exNameDone]}>{exercise.name}</Text>
        <Text style={styles.exMeta}>{completedSets}/{totalSets} sets completed</Text>
      </View>

      {/* Mini set pips */}
      <View style={styles.setPips}>
        {exercise.sets.map((s) => (
          <View
            key={s.id}
            style={[styles.pip, s.isCompleted && styles.pipDone]}
          />
        ))}
      </View>

      {isEditable && <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />}
    </TouchableOpacity>
  );
};

// ── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30, gap: 12 },

  // Date navigator
  dateNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  arrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primary + '18',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowBtnDisabled: { backgroundColor: Colors.surface, opacity: 0.4 },
  dateActions: { flexDirection: 'row', gap: 8 },
  dateLabelContainer: { alignItems: 'center', gap: 4 },
  dateLabelText: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  jumpToToday: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '600',
  },

  // Shared list content
  listContent: { padding: 16, paddingBottom: 60 },
  pickPrompt: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginBottom: 14,
  },

  // Group header (shown above exercise list)
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 4,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  groupHeaderLabel: {
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },

  // Group picker cards
  groupCard: {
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
  groupCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupCardContent: { flex: 1 },
  groupCardTitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: '600' },
  groupCardSub: { color: Colors.textMuted, fontSize: 12, marginTop: 2 },

  // Exercise rows
  exerciseRow: {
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
  exerciseRowDone: {
    borderColor: Colors.success + '44',
    backgroundColor: Colors.success + '0A',
  },
  exBadge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: Colors.primary + '22',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exBadgeDone: { backgroundColor: Colors.success },
  exBadgeNum: { color: Colors.primary, fontWeight: '700', fontSize: 13 },
  exContent: { flex: 1 },
  exName: { color: Colors.textPrimary, fontSize: 15, fontWeight: '600' },
  exNameDone: { color: Colors.textSecondary },
  exMeta: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
  setPips: { flexDirection: 'row', gap: 4 },
  pip: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  pipDone: { backgroundColor: Colors.success },

  // Empty states
  emptyTitle: { color: Colors.textSecondary, fontSize: 16, fontWeight: '600', textAlign: 'center' },
  emptySub: { color: Colors.textMuted, fontSize: 13, textAlign: 'center', lineHeight: 20 },
});

export default WorkoutScreen;
