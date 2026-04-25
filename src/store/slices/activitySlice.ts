import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ActivityOverview } from '../../types/activity.types';

export interface ActivityState {
  overview: ActivityOverview | null;
  selectedRange: '4W' | '1M' | '3M' | '1Y';
  selectedExercise: string | null;
  isLoading: boolean;
  error: string | null;
}

const mockData: ActivityOverview = {
  range: '4W',
  totalVolumeKg: 12550,
  volumeByDay: [
    { label: 'W1', volumeKg: 3000 },
    { label: 'W2', volumeKg: 3500 },
    { label: 'W3', volumeKg: 2800 },
    { label: 'W4', volumeKg: 4200 },
  ],
  exerciseProgressions: [
    {
      exercise: 'Bicep Curl',
      exerciseId: 'e1',
      trend: 'improving',
      percentChange: 12,
      sessions: [
        { date: 'Apr 16', weightKg: 20, reps: 10, sets: 3 },
        { date: 'Apr 21', weightKg: 25, reps: 8, sets: 3 },
        { date: 'Apr 28', weightKg: 30, reps: 8, sets: 3 }
      ]
    },
    {
      exercise: 'Squat',
      exerciseId: 'e2',
      trend: 'improving',
      percentChange: 5,
      sessions: [
        { date: 'Apr 10', weightKg: 80, reps: 5, sets: 5 },
        { date: 'Apr 18', weightKg: 85, reps: 5, sets: 5 },
      ]
    }
  ],
  personalRecords: [
    { id: 'pr1', exercise: 'Bench Press', exerciseId: 'e3', weightKg: 100, reps: 6, achievedAt: '2026-04-20', isNew: true },
    { id: 'pr2', exercise: 'Bicep Curl', exerciseId: 'e1', weightKg: 30, reps: 8, achievedAt: '2026-04-28' },
    { id: 'pr3', exercise: 'Lat Pulldown', exerciseId: 'e4', weightKg: 75, reps: 10, achievedAt: '2026-04-15' }
  ],
  recentSessions: [
    { id: 's1', date: 'Today, 06:30 AM', totalVolumeKg: 8400, durationMinutes: 65, primaryExercise: 'Upper Body Power', exercises: ['Bench Press', 'Rows'], typeIcon: 'fitness-center' },
    { id: 's2', date: 'Yesterday, 17:15 PM', totalVolumeKg: 0, durationMinutes: 30, primaryExercise: 'Recovery Run', exercises: ['Running'], typeIcon: 'directions-run' },
    { id: 's3', date: 'Oct 12, 07:00 AM', totalVolumeKg: 11200, durationMinutes: 80, primaryExercise: 'Lower Body Hypertrophy', exercises: ['Squats', 'Leg Press'], typeIcon: 'fitness-center' },
  ],
  stats: {
    totalSessions: 42,
    avgVolumeKg: 12.3, // shown in K
    currentStreak: 7,
    longestStreak: 14
  }
};

const initialState: ActivityState = {
  overview: mockData,
  selectedRange: '4W',
  selectedExercise: null,
  isLoading: false,
  error: null,
};

const activitySlice = createSlice({
  name: 'activity',
  initialState,
  reducers: {
    setRange: (state, action: PayloadAction<'4W' | '1M' | '3M' | '1Y'>) => {
      state.selectedRange = action.payload;
    },
    setSelectedExercise: (state, action: PayloadAction<string | null>) => {
      state.selectedExercise = action.payload;
    }
  }
});

export const { setRange, setSelectedExercise } = activitySlice.actions;
export default activitySlice.reducer;
