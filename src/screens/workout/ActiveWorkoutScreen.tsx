import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
} from "react-native";
import { Alert } from "../../utils/alertUtils";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store";
import {
  finishWorkout,
  updateSet,
  addSet,
  removeSet,
  swapExercise,
  removeExercise,
} from "../../store/slices/activeWorkoutSlice";
import { SessionTimer } from "../../components/workout/SessionTimer";
import { ExerciseLogCard } from "../../components/workout/ExerciseLogCard";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../hooks/useAuth";
import { workoutsService } from "../../services/workouts.service";
import { SensorSetModal } from '../../components/workout/SensorSetModal';
import type { SensorSetTarget } from '../../features/sensor-session/sensorSession.types';

export const ActiveWorkoutScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const { token } = useAuth();
  const session = useSelector(
    (state: RootState) => state.activeWorkout.currentSession,
  );
  const [isActive, setIsActive] = useState(true);
  const flatListRef = useRef<FlatList>(null);
  const [sensorTarget, setSensorTarget] = useState<SensorSetTarget | null>(null);

  useEffect(() => {
    if (!session) {
      navigation.replace('ExerciseList');
    }
  }, [session, navigation]);

  const handleFinish = () => {
    const completedSets = session?.exercises.reduce((acc, ex) => 
      acc + ex.sets.filter(s => s.isCompleted).length, 0
    ) || 0;

    if (completedSets === 0) {
      Alert.alert(
        "Discard Workout?",
        "You haven't completed any sets. Do you want to discard this session?",
        [
          { text: "Continue Workout", style: "cancel" },
          { 
            text: "Discard", 
            style: "destructive", 
            onPress: () => {
               // We should probably have a discard action, but for now finish is fine if we handle 0 sets in summary
               dispatch(finishWorkout());
               navigation.navigate("ExerciseList");
            }
          },
        ]
      );
      return;
    }

    Alert.alert(
      "Finish Workout",
      "Ready to save your progress?",
      [
        { text: "Keep Training", style: "cancel" },
        {
          text: "Finish & Save",
          style: "default",
          onPress: async () => {
            setIsActive(false);
            if (session) {
              const completedSession = {
                ...session,
                isCompleted: true,
                endTime: new Date().toISOString(),
              };
              if (token) {
                try {
                  await workoutsService.saveWorkoutSession(completedSession, token);
                  dispatch(finishWorkout());
                } catch (error) {
                  console.error("Failed to sync workout to server:", error);
                  Alert.alert("Sync Error", "Workout saved locally. Will retry on next sync.");
                  dispatch(finishWorkout());
                }
              } else {
                dispatch(finishWorkout());
              }
            }
            navigation.navigate('WorkoutSummary');
          },
        },
      ],
    );
  };

  if (!session) return null;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backBtn}
        >
          <Ionicons name="chevron-back" size={24} color="#333" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <Text style={styles.title} numberOfLines={1}>{session.groupLabel}</Text>
          <SessionTimer isActive={isActive && !session.isCompleted} />
        </View>

        <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
          <LinearGradient
            colors={['#4CAF50', '#45a049']}
            style={styles.finishGradient}
          >
            <Text style={styles.finishText}>Finish</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={session.exercises}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ExerciseLogCard
            exercise={item}
            onUpdateSet={(setId, w, r, done) =>
              dispatch(
                updateSet({
                  exerciseId: item.id,
                  setId,
                  weight: w,
                  reps: r,
                  isCompleted: done,
                }),
              )
            }
            onAddSet={() => dispatch(addSet({ exerciseId: item.id }))}
            onRemoveSet={(setId) =>
              dispatch(removeSet({ exerciseId: item.id, setId }))
            }
            onSwap={(name) =>
              dispatch(
                swapExercise({ oldExerciseId: item.id, newExerciseName: name }),
              )
            }
            onSkip={() => {
              Alert.alert(
                "Remove Exercise",
                `Are you sure you want to remove ${item.name} from today's session?`,
                [
                  { text: "Cancel", style: "cancel" },
                  { 
                    text: "Remove", 
                    style: "destructive", 
                    onPress: () => dispatch(removeExercise({ exerciseId: item.id }))
                  }
                ]
              );
            }}
            onUseSensor={(set) => setSensorTarget({
              exerciseId: item.id, setId: set.id, profileId: item.exerciseId,
              placementProfileId: 'phone-armband',
              enteredWeightKg: set.weight === null ? null : set.weight / 2.2046226218,
              setType: set.setType ?? 'working',
            })}
          />
        )}
      />
      <SensorSetModal visible={sensorTarget !== null} target={sensorTarget} onClose={() => setSensorTarget(null)} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9ff" },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  backBtn: { padding: 4 },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  title: { 
    fontSize: 18, 
    fontWeight: "800", 
    color: "#1a1a1a",
    marginBottom: 2 
  },
  finishBtn: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  finishGradient: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  finishText: { 
    color: "white", 
    fontWeight: "bold",
    fontSize: 14 
  },
  listContent: { 
    padding: 16, 
    paddingBottom: 40 
  },
});

