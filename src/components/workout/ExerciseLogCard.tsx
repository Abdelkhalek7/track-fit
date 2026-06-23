import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { LoggedExercise, SetRecord } from '../../types/logging.types';
import { getExerciseSensorProfile } from '../../sensors/profiles/exerciseProfiles';
import { SetInputRow } from './SetInputRow';
import { SwapExerciseModal } from './SwapExerciseModal';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  exercise: LoggedExercise;
  onUpdateSet: (setId: string, weight: number | null, reps: number | null, isCompleted: boolean) => void;
  onAddSet: () => void;
  onRemoveSet: (setId: string) => void;
  onSwap: (newExerciseName: string) => void;
  onSkip: () => void;
  onUseSensor?: (set: SetRecord) => void;
}

export const ExerciseLogCard: React.FC<Props> = ({ exercise, onUpdateSet, onAddSet, onRemoveSet, onSwap, onSkip, onUseSensor }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  
  const history = useSelector((state: RootState) => state.activeWorkout.workoutHistory);

  const previousPerformance = useMemo(() => {
    // Look for the most recent completed workout that had this exercise
    for (let i = history.length - 1; i >= 0; i--) {
      const workout = history[i];
      const prevEx = workout.exercises.find(ex => ex.name === exercise.name || ex.exerciseId === exercise.exerciseId);
      if (prevEx) {
        // Find the best set or the first set
        const bestSet = prevEx.sets.reduce((prev, curr) => {
          if (!prev) return curr;
          if ((curr.weight || 0) * (curr.reps || 0) > (prev.weight || 0) * (prev.reps || 0)) return curr;
          return prev;
        }, prevEx.sets[0]);

        if (bestSet && bestSet.weight && bestSet.reps) {
          return `${bestSet.weight} lbs x ${bestSet.reps}`;
        }
      }
    }
    return "First time";
  }, [history, exercise.name, exercise.exerciseId]);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{exercise.name}</Text>
          <View style={styles.prevContainer}>
             <Ionicons name="time-outline" size={12} color="#888" />
             <Text style={styles.prevLabel}> Last: {previousPerformance}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.menuIcon} onPress={() => setMenuVisible(!menuVisible)}>
          <Ionicons name="ellipsis-horizontal" size={20} color="#666" />
        </TouchableOpacity>
      </View>
      
      {menuVisible && (
        <View style={styles.menu}>
          <TouchableOpacity style={styles.menuItem} onPress={() => { setModalVisible(true); setMenuVisible(false); }}>
            <Ionicons name="swap-horizontal" size={16} color="#333" />
            <Text style={styles.menuItemText}>Swap Exercise</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={() => { onSkip(); setMenuVisible(false); }}>
            <Ionicons name="trash-outline" size={16} color="#FF3B30" />
            <Text style={[styles.menuItemText, {color: '#FF3B30'}]}>Remove</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.tableHeader}>
        <Text style={[styles.colHeader, { flex: 0.8 }]}>SET</Text>
        <Text style={[styles.colHeader, { flex: 1.2 }]}>PREVIOUS</Text>
        <Text style={styles.colHeader}>LBS</Text>
        <Text style={styles.colHeader}>REPS</Text>
        <Text style={[styles.colHeader, { flex: 0.8 }]}>DONE</Text>
      </View>
      
      <View style={styles.setsContainer}>
        {exercise.sets.map((set, index) => (
          <SetInputRow
            key={set.id}
            setRecord={set}
            onUpdate={(weight, reps, isCompleted) => onUpdateSet(set.id, weight, reps, isCompleted)}
            onDelete={() => onRemoveSet(set.id)}
            onUseSensor={getExerciseSensorProfile(exercise.exerciseId) && onUseSensor ? () => onUseSensor(set) : undefined}
          />
        ))}
      </View>
      
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={onAddSet}
        activeOpacity={0.7}
      >
        <Ionicons name="add" size={20} color="#4d8eff" />
        <Text style={styles.addButtonText}>Add Set</Text>
      </TouchableOpacity>

      <SwapExerciseModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)} 
        onSelectExercise={(name) => {
          onSwap(name);
          setModalVisible(false);
        }} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 16, 
    padding: 16, 
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  titleContainer: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700', color: '#1a1a1a' },
  prevContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  prevLabel: { fontSize: 12, color: '#888', fontWeight: '500' },
  menuIcon: { padding: 4 },
  menu: { 
    position: 'absolute', 
    top: 40, 
    right: 10, 
    backgroundColor: '#fff', 
    padding: 8, 
    borderRadius: 12, 
    zIndex: 100,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    minWidth: 150,
  },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 10, 
    paddingHorizontal: 8 
  },
  menuItemText: { marginLeft: 10, fontSize: 14, fontWeight: '500', color: '#333' },
  tableHeader: { 
    flexDirection: 'row', 
    paddingBottom: 8, 
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  colHeader: { 
    flex: 1, 
    textAlign: 'center', 
    fontSize: 10, 
    fontWeight: '700',
    color: '#bbb',
    letterSpacing: 0.5,
  },
  setsContainer: { marginBottom: 8 },
  addButton: { 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10, 
    backgroundColor: 'rgba(77,142,255,0.08)', 
    borderRadius: 10, 
    marginTop: 8 
  },
  addButtonText: { 
    color: '#4d8eff', 
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 4,
  },
});

