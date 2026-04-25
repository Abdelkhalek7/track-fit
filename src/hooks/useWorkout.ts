import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import {
  startSession,
  stopSession,
  addRep,
  setMotionData,
  addRepMarker,
  setExercise,
} from '../store/slices/workoutSlice';
import { sensorService } from '../services/sensor.service';
import { Exercise } from '../types/workout.types';

export const useWorkout = () => {
  const dispatch = useDispatch();
  const workoutState = useSelector((state: RootState) => state.workout);

  const handleStartSession = () => dispatch(startSession());
  const handleStopSession = () => dispatch(stopSession());
  const handleSelectExercise = (exercise: Exercise) => dispatch(setExercise(exercise));

  useEffect(() => {
    if (workoutState.isActive && workoutState.sensor.connected) {
      let lastRepDetected = false;
      const sub = sensorService.subscribeToMotion((data) => {
        dispatch(setMotionData(data.amplitude));
        if (data.repDetected && !lastRepDetected) {
          dispatch(addRep());
          dispatch(addRepMarker());
        }
        lastRepDetected = data.repDetected;
      });
      return () => sub.unsubscribe();
    }
  }, [workoutState.isActive, workoutState.sensor.connected, dispatch]);

  return {
    ...workoutState,
    startSession: handleStartSession,
    stopSession: handleStopSession,
    selectExercise: handleSelectExercise,
  };
};
