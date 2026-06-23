import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet,
  Platform,
  LayoutAnimation
} from 'react-native';
import { SetRecord } from '../../types/logging.types';
import { Ionicons } from '@expo/vector-icons';

interface SetInputRowProps {
  setRecord: SetRecord;
  onUpdate: (weight: number | null, reps: number | null, isCompleted: boolean) => void;
  onDelete: () => void;
  onUseSensor?: () => void;
}

export const SetInputRow: React.FC<SetInputRowProps> = ({ setRecord, onUpdate, onDelete, onUseSensor }) => {
  const [weight, setWeight] = useState(setRecord.weight?.toString() || '');
  const [reps, setReps] = useState(setRecord.reps?.toString() || '');

  useEffect(() => { setWeight(setRecord.weight?.toString() ?? ''); }, [setRecord.weight]);
  useEffect(() => { setReps(setRecord.reps?.toString() ?? ''); }, [setRecord.reps]);

  const toggleComplete = () => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    const w = weight ? parseFloat(weight) : null;
    const r = reps ? parseInt(reps, 10) : null;
    onUpdate(w, r, !setRecord.isCompleted);
  };

  const handleWeightChange = (val: string) => {
    setWeight(val);
    const w = val ? parseFloat(val) : null;
    const r = reps ? parseInt(reps, 10) : null;
    onUpdate(w, r, setRecord.isCompleted);
  };

  const handleRepsChange = (val: string) => {
    setReps(val);
    const w = weight ? parseFloat(weight) : null;
    const r = val ? parseInt(val, 10) : null;
    onUpdate(w, r, setRecord.isCompleted);
  };

  return (
    <View style={[
      styles.row, 
      setRecord.isCompleted && styles.completedRow
    ]}>
      <View style={[styles.cell, { flex: 0.8 }]}>
        <Text style={[styles.setText, setRecord.isCompleted && styles.completedText]}>
          {setRecord.setNumber}
        </Text>
        {onUseSensor && !setRecord.isCompleted && <TouchableOpacity onPress={onUseSensor} accessibilityLabel="Use phone sensor">
          <Ionicons name="phone-portrait-outline" size={15} color="#4d8eff" />
        </TouchableOpacity>}
      </View>
      
      <View style={[styles.cell, { flex: 1.2 }]}>
        <Text style={styles.prevText}>—</Text>
      </View>

      <View style={styles.cell}>
        <TextInput
          style={[styles.input, setRecord.isCompleted && styles.completedInput]}
          value={weight}
          onChangeText={handleWeightChange}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor="#ccc"
          editable={!setRecord.isCompleted}
        />
      </View>

      <View style={styles.cell}>
        <TextInput
          style={[styles.input, setRecord.isCompleted && styles.completedInput]}
          value={reps}
          onChangeText={handleRepsChange}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor="#ccc"
          editable={!setRecord.isCompleted}
        />
      </View>

      <View style={[styles.cell, { flex: 0.8 }]}>
        <TouchableOpacity 
          style={[
            styles.checkBtn,
            setRecord.isCompleted && styles.checkBtnActive
          ]} 
          onPress={toggleComplete}
        >
          <Ionicons 
            name={setRecord.isCompleted ? "checkmark" : "remove"} 
            size={18} 
            color={setRecord.isCompleted ? "white" : "#ddd"} 
          />
        </TouchableOpacity>
      </View>

      {!setRecord.isCompleted && (
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
          <Ionicons name="close-circle" size={18} color="#FF3B30" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 8,
    borderRadius: 8,
    marginVertical: 2,
  },
  completedRow: {
    backgroundColor: '#f9f9f9',
  },
  cell: { 
    flex: 1, 
    alignItems: 'center',
    justifyContent: 'center',
  },
  setText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  prevText: {
    fontSize: 12,
    color: '#bbb',
  },
  input: {
    backgroundColor: '#f2f2f7',
    width: '80%',
    height: 36,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  completedInput: {
    backgroundColor: 'transparent',
    color: '#bbb',
  },
  completedText: {
    color: '#bbb',
  },
  checkBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  deleteBtn: {
    position: 'absolute',
    right: -5,
    top: -5,
    padding: 10,
    zIndex: 1,
  }
});

