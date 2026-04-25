import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { AppText } from "../../components/common/AppText";
import { MainStackParamList } from "../../types/navigation.types";
import { saveCustomWorkout } from "../../store/slices/plannerSlice";
import { PlannedExercise, PlannedSet } from "../../types/planner.types";

type NavigationProp = NativeStackNavigationProp<MainStackParamList>;
type BuilderRouteProp = RouteProp<MainStackParamList, "WorkoutBuilder">;

const generateId = () => Math.random().toString(36).substring(2, 9);

export const WorkoutBuilderScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<BuilderRouteProp>();
  const dispatch = useDispatch();

  const prefilledDate =
    route.params?.date || new Date().toISOString().split("T")[0];

  const [workoutName, setWorkoutName] = useState("Custom Workout");
  const [exercises, setExercises] = useState<PlannedExercise[]>([]);

  const handleAddExercises = () => {
    navigation.navigate("ExerciseLibrary", {
      onSelectExercises: (selected) => {
        const newExercises: PlannedExercise[] = selected.map((ex) => ({
          id: `new-${generateId()}`,
          exerciseName: ex,
          muscleGroup: "Unknown", // Ideally map this correctly from library
          sets: [
            {
              id: `s-${generateId()}`,
              reps: 10,
              weightKg: 20,
              completed: false,
            },
            {
              id: `s-${generateId()}`,
              reps: 10,
              weightKg: 20,
              completed: false,
            },
            {
              id: `s-${generateId()}`,
              reps: 10,
              weightKg: 20,
              completed: false,
            },
          ],
        }));
        setExercises((prev) => [...prev, ...newExercises]);
      },
    });
  };

  const removeExercise = (id: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== id));
  };

  const addSet = (exerciseId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id === exerciseId) {
          const lastSet = ex.sets[ex.sets.length - 1];
          return {
            ...ex,
            sets: [
              ...ex.sets,
              {
                id: `s-${generateId()}`,
                reps: lastSet ? lastSet.reps : 10,
                weightKg: lastSet ? lastSet.weightKg : 20,
                completed: false,
              },
            ],
          };
        }
        return ex;
      }),
    );
  };

  const updateSet = (
    exerciseId: string,
    setId: string,
    field: "reps" | "weightKg",
    value: string,
  ) => {
    const num = parseInt(value) || 0;
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id === exerciseId) {
          return {
            ...ex,
            sets: ex.sets.map((s) =>
              s.id === setId ? { ...s, [field]: num } : s,
            ),
          };
        }
        return ex;
      }),
    );
  };

  const removeSet = (exerciseId: string, setId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id === exerciseId) {
          return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
        }
        return ex;
      }),
    );
  };

  const handleApply = () => {
    if (exercises.length === 0) return;

    dispatch(
      saveCustomWorkout({
        date: prefilledDate,
        workout: {
          id: `w-${generateId()}`,
          name: workoutName,
          exercises,
          totalVolume: exercises.reduce(
            (total, ex) =>
              total +
              ex.sets.reduce(
                (v, s) => v + (s.weightKg || 0) * (s.reps || 0),
                0,
              ),
            0,
          ),
          completed: false,
        },
      }),
    );
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={Colors.textPrimary}
          />
        </TouchableOpacity>
        <AppText variant="heading2" color={Colors.textPrimary}>
          Build Workout
        </AppText>
        <TouchableOpacity>
          <AppText variant="bodyMd" color={Colors.primary}>
            Save
          </AppText>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inputGroup}>
          <AppText variant="label" color={Colors.textSecondary}>
            Workout Name
          </AppText>
          <TextInput
            style={styles.nameInput}
            value={workoutName}
            onChangeText={setWorkoutName}
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        <AppText
          variant="heading2"
          color={Colors.textPrimary}
          style={styles.sectionTitle}
        >
          Exercises ({exercises.length})
        </AppText>
        <View style={styles.divider} />

        {exercises.map((ex, exIndex) => (
          <View key={ex.id} style={styles.exerciseCard}>
            <View style={styles.exerciseHeader}>
              <AppText variant="heading2" color={Colors.textPrimary}>
                {exIndex + 1}. {ex.exerciseName}
              </AppText>
              <TouchableOpacity onPress={() => removeExercise(ex.id)}>
                <MaterialCommunityIcons
                  name="close"
                  size={20}
                  color={Colors.textMuted}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.tableHeader}>
              <AppText
                variant="label"
                color={Colors.textSecondary}
                style={{ width: 40 }}
              >
                SET
              </AppText>
              <AppText
                variant="label"
                color={Colors.textSecondary}
                style={{ flex: 1, textAlign: "center" }}
              >
                KG
              </AppText>
              <AppText
                variant="label"
                color={Colors.textSecondary}
                style={{ flex: 1, textAlign: "center" }}
              >
                REPS
              </AppText>
              <View style={{ width: 30 }} />
            </View>

            {ex.sets.map((set, sIndex) => (
              <View key={set.id} style={styles.setRow}>
                <AppText
                  variant="bodyMd"
                  color={Colors.textSecondary}
                  style={{ width: 40 }}
                >
                  {sIndex + 1}
                </AppText>
                <TextInput
                  style={styles.setCellInput}
                  keyboardType="numeric"
                  value={set.weightKg ? set.weightKg.toString() : ""}
                  onChangeText={(val) =>
                    updateSet(ex.id, set.id, "weightKg", val)
                  }
                />
                <TextInput
                  style={styles.setCellInput}
                  keyboardType="numeric"
                  value={set.reps ? set.reps.toString() : ""}
                  onChangeText={(val) => updateSet(ex.id, set.id, "reps", val)}
                />
                <TouchableOpacity
                  onPress={() => removeSet(ex.id, set.id)}
                  style={{ width: 30, alignItems: "flex-end" }}
                >
                  <MaterialCommunityIcons
                    name="minus-circle-outline"
                    size={20}
                    color={Colors.danger}
                  />
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity
              style={styles.addSetBtn}
              onPress={() => addSet(ex.id)}
            >
              <MaterialCommunityIcons
                name="plus"
                size={16}
                color={Colors.primary}
              />
              <AppText variant="bodyMd" color={Colors.primary}>
                Add Set
              </AppText>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          style={styles.addExerciseCard}
          onPress={handleAddExercises}
        >
          <MaterialCommunityIcons
            name="plus"
            size={20}
            color={Colors.textSecondary}
          />
          <AppText
            variant="bodyLg"
            color={Colors.textSecondary}
            style={{ marginLeft: 8 }}
          >
            Add Exercise from Library
          </AppText>
        </TouchableOpacity>

        <View style={styles.footerActions}>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleApply}>
            <MaterialCommunityIcons name="calendar" size={20} color="#FFF" />
            <AppText
              variant="bodyLg"
              color="#FFF"
              style={styles.primaryBtnText}
            >
              Apply to {prefilledDate}
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn}>
            <MaterialCommunityIcons
              name="content-save"
              size={20}
              color={Colors.primary}
            />
            <AppText
              variant="bodyLg"
              color={Colors.primary}
              style={{ marginLeft: 8 }}
            >
              Save as Template
            </AppText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerBtn: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  content: { padding: 16, paddingBottom: 40 },
  inputGroup: { marginBottom: 24 },
  nameInput: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    color: Colors.textPrimary,
    fontFamily: "SpaceGrotesk-Bold",
    fontSize: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: { marginBottom: 8 },
  divider: { height: 1, backgroundColor: Colors.border, marginBottom: 16 },
  exerciseCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  exerciseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: "row",
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 8,
  },
  setCellInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 8,
    marginHorizontal: 4,
    paddingVertical: 8,
    textAlign: "center",
    color: Colors.textPrimary,
    fontFamily: "SpaceGrotesk-Regular",
  },
  addSetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "rgba(77, 142, 255, 0.2)",
    borderStyle: "dashed",
    borderRadius: 12,
  },
  addExerciseCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: "dashed",
    marginBottom: 24,
  },
  footerActions: {
    gap: 12,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
  },
  primaryBtnText: {
    marginLeft: 8,
    fontWeight: "bold",
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(77, 142, 255, 0.1)",
    paddingVertical: 16,
    borderRadius: 16,
  },
});
