import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Exercise, Set, WorkoutSummary } from '../../types/workout.types';

export interface WorkoutState {
  currentExercise: Exercise | null;
  isActive: boolean;
  startTime: string | null;
  reps: number;
  sets: Set[];
  motionData: number[];
  repMarkers: number[];
  range: number;
  tempo: 'Controlled' | 'Fast' | 'Explosive';
  status: 'Good' | 'Poor' | 'Excellent';
  reachedFailure: boolean;
  sensor: {
    connected: boolean;
    deviceId: string | null;
    deviceName: string | null;
  };
  summary: WorkoutSummary | null;
}

const initialState: WorkoutState = {
  currentExercise: null,
  isActive: false,
  startTime: null,
  reps: 0,
  sets: [],
  motionData: [],
  repMarkers: [],
  range: 0,
  tempo: 'Controlled',
  status: 'Good',
  reachedFailure: false,
  sensor: {
    connected: false,
    deviceId: null,
    deviceName: null,
  },
  summary: null,
};

const workoutSlice = createSlice({
  name: 'workout',
  initialState,
  reducers: {
    setExercise: (state, action: PayloadAction<Exercise | null>) => {
      state.currentExercise = action.payload;
    },
    startSession: (state) => {
      state.isActive = true;
      state.startTime = new Date().toISOString();
      state.reps = 0;
      state.motionData = [];
      state.repMarkers = [];
      state.reachedFailure = false;
      state.summary = null;
    },
    stopSession: (state) => {
      state.isActive = false;
      state.summary = {
        totalReps: state.reps,
        totalVolume: state.reps * 45, // Dummy calculation
        setsCompleted: state.sets.length + 1,
      };
    },
    addRep: (state) => {
      state.reps += 1;
      state.range = 85 + Math.floor(Math.random() * 15); // mock range updates
    },
    setMotionData: (state, action: PayloadAction<number>) => {
      state.motionData.push(action.payload);
      // Keep last N items to avoid performance issues
      if (state.motionData.length > 50) {
        state.motionData.shift();
        // Shift rep markers accordingly
        state.repMarkers = state.repMarkers.map(i => i - 1).filter(i => i >= 0);
      }
    },
    addRepMarker: (state) => {
      state.repMarkers.push(state.motionData.length - 1);
    },
    setSensorConnected: (state, action: PayloadAction<boolean>) => {
      state.sensor.connected = action.payload;
      if (action.payload) {
        state.sensor.deviceId = 'dummy-id';
        state.sensor.deviceName = 'FitSense Band';
      } else {
        state.sensor.deviceId = null;
        state.sensor.deviceName = null;
      }
    },
  },
});

export const {
  setExercise,
  startSession,
  stopSession,
  addRep,
  setMotionData,
  addRepMarker,
  setSensorConnected,
} = workoutSlice.actions;

export default workoutSlice.reducer;
