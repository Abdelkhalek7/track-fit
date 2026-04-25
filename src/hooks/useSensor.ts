import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sensorService } from '../services/sensor.service';
import { setSensorConnected } from '../store/slices/workoutSlice';
import { RootState } from '../store';

export const useSensor = () => {
  const dispatch = useDispatch();
  const sensorState = useSelector((state: RootState) => state.workout.sensor);

  const connectToSensor = useCallback(async () => {
    try {
      await sensorService.startScan();
      await sensorService.connect('dummy-id');
      dispatch(setSensorConnected(true));
    } catch (error) {
      console.error('Failed to connect to sensor', error);
      dispatch(setSensorConnected(false));
    }
  }, [dispatch]);

  const disconnectSensor = useCallback(async () => {
    await sensorService.disconnect();
    dispatch(setSensorConnected(false));
  }, [dispatch]);

  useEffect(() => {
    // Initial check
    dispatch(setSensorConnected(sensorService.isConnected()));
    return () => {
      // Disconnect on unmount
      sensorService.disconnect();
      dispatch(setSensorConnected(false));
    };
  }, [dispatch]);

  return {
    ...sensorState,
    connectToSensor,
    disconnectSensor,
  };
};
