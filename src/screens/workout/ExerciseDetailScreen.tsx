import React, { useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  LayoutAnimation,
  Platform,
  UIManager,
  Dimensions,
} from "react-native";
import { Alert } from "../../utils/alertUtils";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "../../constants/colors";
import { useDailyLogStore } from "../../store/dailyLogStore";
import { DailySetRecord } from "../../types/dailyLog.types";
import { formatDateLabel } from "../../utils/dateUtils";
import { LineChart } from "react-native-chart-kit";

const getVolumeGradient = (
  vol: number,
  min: number,
  max: number,
): readonly [string, string, ...string[]] => {
  const ratio = max === min ? 1 : (vol - min) / (max - min);
  if (ratio > 0.75) return ["#ff4b4b", "#ff7b7b"];
  if (ratio > 0.4) return ["#f59e0b", "#fbbf24"];
  return ["#10b981", "#34d399"];
};

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type RouteParams = { date: string; exerciseId: string };

// ── SetRow ──────────────────────────────────────────────────────────────────

interface SetRowProps {
  set: DailySetRecord;
  previousWeight: number | null;
  previousReps: number | null;
  suggestedWeight: number | null;
  suggestedReps: number | null;
  onUpdate: (weight: number | null, reps: number | null, done: boolean) => void;
  onDelete: () => void;
}

const SetRow: React.FC<SetRowProps> = ({
  set,
  previousWeight,
  previousReps,
  suggestedWeight,
  suggestedReps,
  onUpdate,
  onDelete,
}) => {
  const [weight, setWeightStr] = useState(set.weight?.toString() ?? "");
  const [reps, setRepsStr] = useState(set.reps?.toString() ?? "");

  const commit = (w: string, r: string, done: boolean) => {
    onUpdate(w ? parseFloat(w) : null, r ? parseInt(r, 10) : null, done);
  };

  const handleToggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    commit(weight, reps, !set.isCompleted);
  };

  const fillSuggested = () => {
    const w = suggestedWeight?.toString() ?? "";
    const r = suggestedReps?.toString() ?? "";
    setWeightStr(w);
    setRepsStr(r);
    commit(w, r, set.isCompleted);
  };

  return (
    <View style={[styles.setRow, set.isCompleted && styles.setRowDone]}>
      {/* Set number */}
      <View style={styles.setNumCell}>
        <Text style={[styles.setNum, set.isCompleted && styles.setNumDone]}>
          {set.setNumber}
        </Text>
      </View>

      {/* Previous / suggestion */}
      <View style={styles.prevCell}>
        {previousWeight && previousReps ? (
          //onPress={fillSuggested}
          <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.prevValue}>
              {previousWeight}×{previousReps}
            </Text>
            <Text style={styles.prevHint}>tap to fill</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.prevNone}>—</Text>
        )}
      </View>

      {/* Weight */}
      <View style={styles.inputCell}>
        <TextInput
          style={[styles.input, set.isCompleted && styles.inputDone]}
          value={weight}
          onChangeText={(v) => {
            setWeightStr(v);
            commit(v, reps, set.isCompleted);
          }}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={Colors.textMuted}
          editable={!set.isCompleted}
          returnKeyType="next"
        />
        <Text style={styles.unit}>kg</Text>
      </View>

      {/* Reps */}
      <View style={styles.inputCell}>
        <TextInput
          style={[styles.input, set.isCompleted && styles.inputDone]}
          value={reps}
          onChangeText={(v) => {
            setRepsStr(v);
            commit(weight, v, set.isCompleted);
          }}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={Colors.textMuted}
          editable={!set.isCompleted}
          returnKeyType="done"
        />
        <Text style={styles.unit}>reps</Text>
      </View>

      {/* Done toggle */}
      <TouchableOpacity
        style={[styles.doneBtn, set.isCompleted && styles.doneBtnActive]}
        onPress={handleToggle}
      >
        <Ionicons
          name={set.isCompleted ? "checkmark" : "checkmark-outline"}
          size={18}
          color={set.isCompleted ? "#fff" : Colors.textMuted}
        />
      </TouchableOpacity>

      {/* Delete (only when not done) */}
      {!set.isCompleted && (
        <TouchableOpacity
          onPress={onDelete}
          hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
        >
          <Ionicons
            name="remove-circle"
            size={18}
            color={Colors.danger + "aa"}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

// ── ExerciseDetailScreen ─────────────────────────────────────────────────────

export const ExerciseDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { date, exerciseId } = route.params as RouteParams;

  const { logs, updateSet, addSet, removeSet } = useDailyLogStore();
  const log = logs[date];
  const exercise = log?.exercises.find((e) => e.id === exerciseId);

  // Look for previous performance from older logs
  const previousData = useMemo(() => {
    const sortedDates = Object.keys(logs)
      .filter((d) => d < date)
      .sort()
      .reverse();
    for (const d of sortedDates) {
      const prevEx = logs[d].exercises.find(
        (e) =>
          e.name === exercise?.name || e.exerciseId === exercise?.exerciseId,
      );
      if (prevEx) {
        return prevEx.sets.filter((s) => s.isCompleted && s.weight && s.reps);
      }
    }
    return null;
  }, [logs, date, exercise]);

  // Extract historical max weight across multiple dates for the chart
  const historyData = useMemo(() => {
    const sortedDates = Object.keys(logs)
      .filter((d) => d <= date)
      .sort(); // oldest to newest
    const dataPoints: {
      date: string;
      label: string;
      sets: { weight: number; reps: number; volume: number }[];
    }[] = [];

    for (const d of sortedDates) {
      const prevEx = logs[d].exercises.find(
        (e) =>
          e.name === exercise?.name || e.exerciseId === exercise?.exerciseId,
      );
      if (prevEx) {
        const completedSets = prevEx.sets.filter(
          (s) => s.isCompleted && s.weight && s.reps,
        );
        if (completedSets.length > 0) {
          const mappedSets = completedSets.map((s) => ({
            weight: s.weight!,
            reps: s.reps!,
            volume: s.weight! * s.reps!,
          }));
          const dateObj = new Date(`${d}T12:00:00`);
          const label = `${dateObj.getDate()}/${dateObj.getMonth() + 1}`; // e.g. 27/4
          dataPoints.push({ date: d, label, sets: mappedSets });
        }
      }
    }
    // Return all sessions for the chart
    return dataPoints;
  }, [logs, date, exercise]);

  const handleUpdate = useCallback(
    (setId: string, w: number | null, r: number | null, done: boolean) => {
      updateSet(date, exerciseId, setId, w, r, done);
    },
    [date, exerciseId, updateSet],
  );

  const handleAddSet = useCallback(() => {
    addSet(date, exerciseId);
  }, [date, exerciseId, addSet]);

  const handleRemoveSet = useCallback(
    (setId: string) => {
      if ((exercise?.sets.length ?? 0) <= 1) {
        Alert.alert("Cannot remove", "An exercise must have at least one set.");
        return;
      }
      removeSet(date, exerciseId, setId);
    },
    [date, exerciseId, exercise, removeSet],
  );

  if (!exercise || !log) return null;

  const completedSets = exercise.sets.filter((s) => s.isCompleted).length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {exercise.name}
          </Text>
          <Text style={styles.headerSub}>
            {formatDateLabel(date)} · {log.groupLabel}
          </Text>
        </View>
        <View style={styles.counterBadge}>
          <Text style={styles.counterText}>
            {completedSets}/{exercise.sets.length}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Column headers */}
        <View style={styles.tableHeader}>
          <Text style={[styles.colLabel, { width: 28 }]}>SET</Text>
          <Text style={[styles.colLabel, { flex: 1 }]}>PREV</Text>
          <Text style={[styles.colLabel, { flex: 1.1, textAlign: "center" }]}>
            WEIGHT
          </Text>
          <Text style={[styles.colLabel, { flex: 1.1, textAlign: "center" }]}>
            REPS
          </Text>
          <Text style={[styles.colLabel, { width: 36, textAlign: "center" }]}>
            ✓
          </Text>
          <View style={{ width: 22 }} />
        </View>

        {/* Set rows */}
        {exercise.sets.map((set, idx) => {
          const prevSet = previousData?.[idx] ?? null;
          return (
            <SetRow
              key={set.id}
              set={set}
              previousWeight={prevSet?.weight ?? null}
              previousReps={prevSet?.reps ?? null}
              suggestedWeight={prevSet?.weight ?? null}
              suggestedReps={prevSet?.reps ?? null}
              onUpdate={(w, r, done) => handleUpdate(set.id, w, r, done)}
              onDelete={() => handleRemoveSet(set.id)}
            />
          );
        })}

        {/* Add set */}
        <TouchableOpacity style={styles.addSetBtn} onPress={handleAddSet}>
          <Ionicons
            name="add-circle-outline"
            size={20}
            color={Colors.primary}
          />
          <Text style={styles.addSetText}>Add Set</Text>
        </TouchableOpacity>

        {/* Auto-save indicator */}
        <View style={styles.autoSaveRow}>
          <Ionicons
            name="cloud-done-outline"
            size={14}
            color={Colors.success}
          />
          <Text style={styles.autoSaveText}>Saved automatically</Text>
        </View>

        {/* Volume Progression Chart */}
        {historyData.length > 0 && (
          <View style={styles.bottomGraphContainer}>
            <Text style={styles.graphTitle}>
              Volume Progression (Weight × Reps)
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.graphScroll}
            >
              <View style={styles.graphBars}>
                {(() => {
                  const allVols = historyData.flatMap((d) =>
                    d.sets.map((s) => s.volume),
                  );
                  const maxVal = Math.max(...allVols);
                  const minVal = Math.min(...allVols);
                  const range = maxVal - minVal || 1;
                  const padding = range * 0.1;
                  const graphMax = maxVal + padding;
                  const graphMin = Math.max(0, minVal - padding);

                  return historyData.map((d, i) => {
                    const isLastDay = i === historyData.length - 1;
                    return (
                      <View key={d.date} style={styles.dayGroup}>
                        <View style={styles.dayBars}>
                          {d.sets.map((set, setIdx) => {
                            const heightPct = Math.max(
                              15,
                              (set.volume / graphMax) * 100,
                            );
                            const gradientColors = getVolumeGradient(
                              set.volume,
                              minVal,
                              maxVal,
                            );
                            return (
                              <View key={setIdx} style={styles.barCol}>
                                <Text
                                  style={[
                                    styles.barVal,
                                    isLastDay && styles.barValActive,
                                  ]}
                                >
                                  {set.weight}×{set.reps}
                                </Text>
                                <View style={styles.barTrack}>
                                  <LinearGradient
                                    colors={gradientColors}
                                    style={[
                                      styles.barFill,
                                      { height: `${heightPct}%` },
                                    ]}
                                  />
                                </View>
                              </View>
                            );
                          })}
                        </View>
                        <Text style={styles.barLabel}>{d.label}</Text>
                      </View>
                    );
                  });
                })()}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Real Line Chart based on historyData */}
        {historyData.length > 0 && (
          <View style={styles.bottomGraphContainer}>
            <Text style={styles.graphTitle}>
              Total Training Volume Overview
            </Text>
            <LineChart
              data={{
                labels: historyData.map((d) => d.label),
                datasets: [
                  {
                    data: historyData.map((d) =>
                      d.sets.reduce((sum, set) => sum + set.volume, 0),
                    ),
                  },
                ],
              }}
              width={Dimensions.get("window").width - 32} // from react-native
              height={220}
              yAxisLabel=""
              yAxisSuffix=""
              fromZero={true}
              withInnerLines={false}
              withOuterLines={false}
              chartConfig={{
                backgroundColor: Colors.background,
                backgroundGradientFrom: Colors.background,
                backgroundGradientTo: Colors.background,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
                labelColor: (opacity = 1) => Colors.textMuted,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: "4",
                  strokeWidth: "2",
                  stroke: Colors.success,
                },
              }}
              bezier={false} // Connect points with straight lines
              style={{
                marginVertical: 8,
                borderRadius: 16,
              }}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// ── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4 },
  headerCenter: { flex: 1 },
  headerTitle: { color: Colors.textPrimary, fontSize: 17, fontWeight: "700" },
  headerSub: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
  counterBadge: {
    backgroundColor: Colors.primary + "22",
    borderWidth: 1,
    borderColor: Colors.primary + "44",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  counterText: { color: Colors.primary, fontWeight: "700", fontSize: 13 },
  scrollContent: { padding: 16, paddingBottom: 60 },

  // Overload banner & Graph
  overloadContainer: {
    backgroundColor: Colors.success + "12",
    borderWidth: 1,
    borderColor: Colors.success + "33",
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  overloadHeader: {
    flexDirection: "row",
    gap: 12,
  },
  overloadIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.success + "22",
    justifyContent: "center",
    alignItems: "center",
  },
  overloadTitle: {
    color: Colors.success,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 3,
  },
  overloadPrev: { color: Colors.textSecondary, fontSize: 12 },
  overloadTarget: {
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },

  bottomGraphContainer: {
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  graphTitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
  },
  graphScroll: {
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  graphBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 120,
    gap: 12,
  },
  dayGroup: {
    alignItems: "center",
  },
  dayBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 1,
    height: 100,
  },
  barCol: {
    alignItems: "center",
    width: 28,
  },
  barVal: {
    color: Colors.textMuted,
    fontSize: 8,
    fontWeight: "700",
    marginBottom: 4,
  },
  barValActive: {
    color: Colors.success,
  },
  barTrack: {
    width: 14,
    height: 80,
    backgroundColor: Colors.surface,
    borderRadius: 4,
    justifyContent: "flex-end",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  barFill: {
    width: "100%",
    backgroundColor: Colors.success + "66",
    borderRadius: 3,
  },
  barFillActive: {
    backgroundColor: Colors.success,
  },
  barLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: "600",
    marginTop: 8,
  },

  firstTimeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.warning + "12",
    borderWidth: 1,
    borderColor: Colors.warning + "33",
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    gap: 10,
  },
  firstTimeText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },

  // Table
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 10,
    marginBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 8,
  },
  colLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  // Set row
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 10,
    marginVertical: 2,
    paddingHorizontal: 4,
    gap: 8,
  },
  setRowDone: { backgroundColor: Colors.success + "0A" },
  setNumCell: { width: 28, alignItems: "center" },
  setNum: { color: Colors.textSecondary, fontWeight: "700", fontSize: 14 },
  setNumDone: { color: Colors.success },
  prevCell: { flex: 1, alignItems: "center" },
  prevValue: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  prevHint: {
    color: Colors.textMuted,
    fontSize: 9,
    textAlign: "center",
    marginTop: 1,
  },
  prevNone: { color: Colors.textMuted, fontSize: 13 },
  inputCell: { flex: 1.1, alignItems: "center" },
  input: {
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    width: "80%",
    height: 38,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  inputDone: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    color: Colors.textMuted,
  },
  unit: {
    color: Colors.textMuted,
    fontSize: 9,
    marginTop: 2,
    textAlign: "center",
  },
  doneBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  doneBtnActive: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },

  // Add set
  addSetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.primary + "44",
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 10,
    gap: 6,
  },
  addSetText: { color: Colors.primary, fontWeight: "700", fontSize: 14 },

  // Auto-save indicator
  autoSaveRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
    gap: 5,
  },
  autoSaveText: { color: Colors.success, fontSize: 11 },
});
