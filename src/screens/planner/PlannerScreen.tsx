import React, { useMemo } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { RootState } from "../../store";
import {
  setSelectedDate,
  setTemplateModalVisible,
  toggleSetCompleted,
  applyTemplateToDay,
  removeWorkoutFromDay,
} from "../../store/slices/plannerSlice";
import { Colors } from "../../constants/colors";
import { AppText } from "../../components/common/AppText";
import { CalendarStrip } from "../../components/planner/CalendarStrip";
import { WorkoutList } from "../../components/planner/WorkoutList";
import { NutritionDaySummary } from "../../components/planner/NutritionDaySummary";
import { EmptyDayState } from "../../components/planner/EmptyDayState";
import { SavedTemplatesModal } from "../../components/planner/SavedTemplatesModal";
import { CalendarDayInfo } from "../../types/planner.types";
import { MainStackParamList } from "../../types/navigation.types";

type NavigationProp = NativeStackNavigationProp<MainStackParamList>;

export const PlannerScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<NavigationProp>();
  const { selectedDate, dayPlans, savedTemplates, isTemplateModalVisible } =
    useSelector((state: RootState) => state.planner);

  const todayStr = new Date().toISOString().split("T")[0];
  const currentPlan = dayPlans[selectedDate] || null;
  const isPast = selectedDate < todayStr;

  // Build calendar day infos
  const dayInfos = useMemo((): CalendarDayInfo[] => {
    return Object.values(dayPlans).map((plan) => ({
      date: plan.date,
      dotType:
        plan.workout && plan.nutrition
          ? "both"
          : plan.workout
            ? "workout"
            : plan.nutrition
              ? "nutrition"
              : "rest",
      hasWorkout: !!plan.workout,
      hasNutrition: !!plan.nutrition,
    }));
  }, [dayPlans]);

  // ── Handlers ──
  const handleToggleSet = (exerciseId: string, setId: string) => {
    dispatch(toggleSetCompleted({ date: selectedDate, exerciseId, setId }));
  };

  const handleOpenTemplates = () => {
    dispatch(setTemplateModalVisible(true));
  };

  const handleCloseTemplates = () => {
    dispatch(setTemplateModalVisible(false));
  };

  const handleSelectTemplate = (templateId: string) => {
    dispatch(applyTemplateToDay({ date: selectedDate, templateId }));
  };

  const handleRemoveWorkout = () => {
    dispatch(removeWorkoutFromDay(selectedDate));
  };

  const handleCreateCustomWorkout = () => {
    dispatch(setTemplateModalVisible(false));
    navigation.navigate("WorkoutBuilder", { date: selectedDate });
  };

  // Format selected date for display
  const formatDisplayDate = (dateStr: string) => {
    if (dateStr === todayStr) return "Today";
    const d = new Date(dateStr + "T00:00:00");
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (dateStr === yesterday.toISOString().split("T")[0]) return "Yesterday";
    if (dateStr === tomorrow.toISOString().split("T")[0]) return "Tomorrow";
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  // ── Determine content state ──
  const hasWorkout = !!currentPlan?.workout;
  const hasNutrition = !!currentPlan?.nutrition;
  const isRestDay = currentPlan?.restDay ?? false;
  const showEmptyState = !hasWorkout;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Ambient glow */}
      <LinearGradient
        colors={["rgba(77, 142, 255, 0.08)", "rgba(5, 20, 36, 0)"]}
        style={styles.ambientGlow}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        pointerEvents="none"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ──── Header ──── */}
        <View style={styles.header}>
          <View>
            <AppText
              variant="label"
              color={Colors.textMuted}
              style={styles.headerLabel}
            >
              PLANNER
            </AppText>
            <AppText variant="heading1" color={Colors.textPrimary}>
              {formatDisplayDate(selectedDate)}
            </AppText>
          </View>
          <View style={styles.headerActions}>
            {!isPast && (
              <TouchableOpacity
                style={styles.headerBtn}
                onPress={handleOpenTemplates}
              >
                <MaterialCommunityIcons
                  name="bookmark-outline"
                  size={19}
                  color={Colors.primary}
                />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => dispatch(setSelectedDate(todayStr))}
            >
              <MaterialCommunityIcons
                name="calendar-today"
                size={19}
                color={Colors.primary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* ──── Calendar Strip ──── */}
        <CalendarStrip
          selectedDate={selectedDate}
          dayInfos={dayInfos}
          onSelectDate={(date) => dispatch(setSelectedDate(date))}
        />

        {/* ──── Day Content ──── */}

        {/* Workout Section */}
        {hasWorkout ? (
          <View style={styles.section}>
            <WorkoutList
              workout={currentPlan!.workout!}
              onToggleSet={handleToggleSet}
              onRemoveWorkout={!isPast ? handleRemoveWorkout : undefined}
              readonly={isPast}
            />

            {/* Quick action: swap template */}
            {!isPast && !currentPlan!.workout!.completed && (
              <TouchableOpacity
                style={styles.swapBtn}
                onPress={handleOpenTemplates}
              >
                <MaterialCommunityIcons
                  name="swap-horizontal"
                  size={16}
                  color={Colors.textMuted}
                />
                <AppText variant="caption" color={Colors.textMuted}>
                  Swap with template
                </AppText>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <EmptyDayState
            isRestDay={isRestDay}
            isPast={isPast}
            onPlanWorkout={handleCreateCustomWorkout}
            onLoadTemplate={handleOpenTemplates}
          />
        )}

        {/* Nutrition Section */}
        {hasNutrition && (
          <View style={styles.section}>
            <NutritionDaySummary nutrition={currentPlan!.nutrition!} />
          </View>
        )}

        {/* Empty Nutrition */}
        {!hasNutrition && currentPlan && (
          <View style={styles.emptyNutrition}>
            <MaterialCommunityIcons
              name="food-apple-outline"
              size={18}
              color={Colors.textMuted}
            />
            <AppText
              variant="bodyMd"
              color={Colors.textMuted}
              style={styles.emptyNutritionText}
            >
              No nutrition data logged
            </AppText>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ──── Saved Templates Modal ──── */}
      <SavedTemplatesModal
        visible={isTemplateModalVisible}
        onClose={handleCloseTemplates}
        onSelectTemplate={handleSelectTemplate}
        onCreateCustom={handleCreateCustomWorkout}
        templates={savedTemplates}
        targetDate={selectedDate}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  ambientGlow: {
    ...StyleSheet.absoluteFillObject,
    height: 250,
    zIndex: 0,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerLabel: {
    marginBottom: 4,
    letterSpacing: 2,
    fontSize: 10,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  swapBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    marginTop: 4,
    marginBottom: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
    borderStyle: "dashed",
  },
  emptyNutrition: {
    marginHorizontal: 16,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyNutritionText: {
    fontStyle: "italic",
  },
});

export default PlannerScreen;
