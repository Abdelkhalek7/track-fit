import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { mobileImuAdapter } from '../sensors/adapters/MobileImuAdapter';
import { DEFAULT_IMU_INTERVAL_MS } from '../sensors/constants';
import { getExerciseSensorProfile } from '../sensors/profiles/exerciseProfiles';
import type { SensorSubscription } from '../sensors/types/sensor.types';
import { SensorSessionController } from '../features/sensor-session/sensorSessionController';
import { sensorSessionActions } from '../features/sensor-session/sensorSessionSlice';
import type { SensorSetTarget } from '../features/sensor-session/sensorSession.types';
import { saveSensorSetResult, useManualSetFallback as manualSetFallbackAction } from '../store/slices/activeWorkoutSlice';

export function useSensorSet() {
  const dispatch = useDispatch<AppDispatch>();
  const session = useSelector((state: RootState) => state.sensorSession);
  const controller = useRef<SensorSessionController | null>(null);
  const sampleSubscription = useRef<SensorSubscription | null>(null);
  const mode = useRef<'idle' | 'calibration' | 'capture'>('idle');
  const sessionStatus = useRef(session.status);
  sessionStatus.current = session.status;

  const stopStream = useCallback(async () => {
    mode.current = 'idle';
    sampleSubscription.current?.unsubscribe();
    sampleSubscription.current = null;
    await mobileImuAdapter.stop();
  }, []);

  const interrupt = useCallback((reason: string) => {
    if (['PREPARING', 'CALIBRATING', 'READY', 'CAPTURING', 'PROCESSING'].includes(sessionStatus.current)) {
      void stopStream();
      dispatch(sensorSessionActions.sensorSessionInterrupted(reason));
    }
  }, [dispatch, stopStream]);

  useEffect(() => {
    const appState = AppState.addEventListener('change', (state) => {
      if (state !== 'active') interrupt('App moved to the background. Recalibration is required.');
    });
    const lifecycle = mobileImuAdapter.subscribeToLifecycle((event) => {
      if (event.state === 'ERROR' || event.state === 'UNAVAILABLE') interrupt(event.error?.message ?? 'Sensor stream ended unexpectedly.');
    });
    return () => { appState.remove(); lifecycle.unsubscribe(); void stopStream(); controller.current?.dispose(); };
  }, [interrupt, stopStream]);

  const prepare = useCallback((target: SensorSetTarget) => {
    const profile = getExerciseSensorProfile(target.profileId);
    if (!profile) throw new Error(`Exercise ${target.profileId} does not have a sensor profile.`);
    controller.current?.dispose();
    controller.current = new SensorSessionController({
      profile, placementProfileId: target.placementProfileId,
      enteredWeightKg: target.enteredWeightKg, setType: target.setType,
    });
    dispatch(sensorSessionActions.prepareSensorSet(target));
  }, [dispatch]);

  const startCalibration = useCallback(async () => {
    if (!controller.current) throw new Error('Prepare a sensor set first.');
    await stopStream();
    if (!await mobileImuAdapter.isAvailable() || !await mobileImuAdapter.requestPermission()) {
      dispatch(sensorSessionActions.sensorSessionInterrupted('Phone motion sensors are unavailable or permission was denied.'));
      return;
    }
    controller.current.beginCalibration();
    dispatch(sensorSessionActions.calibrationStarted());
    mode.current = 'calibration';
    sampleSubscription.current = mobileImuAdapter.subscribe((sample) => {
      if (mode.current === 'calibration') controller.current?.addCalibrationSample(sample);
      if (mode.current === 'capture' && controller.current) {
        controller.current.addCaptureSample(sample);
        if (controller.current.capturedSampleCount % 25 === 0) {
          dispatch(sensorSessionActions.sensorRepCountUpdated(controller.current.estimateAcceptedRepCount()));
        }
      }
    });
    await mobileImuAdapter.start({ requestedIntervalMs: DEFAULT_IMU_INTERVAL_MS });
  }, [dispatch, stopStream]);

  const completeCalibration = useCallback(() => {
    if (!controller.current) throw new Error('No sensor set is prepared.');
    mode.current = 'idle';
    const result = controller.current.completeCalibration();
    dispatch(sensorSessionActions.calibrationCompleted(result));
    if (!result.valid) void stopStream();
    return result;
  }, [dispatch, stopStream]);

  const startCapture = useCallback(() => {
    if (!controller.current) throw new Error('No sensor set is prepared.');
    controller.current.beginCapture();
    mode.current = 'capture';
    dispatch(sensorSessionActions.sensorSetStarted());
  }, [dispatch]);

  const stopCapture = useCallback(async () => {
    if (!controller.current) throw new Error('No sensor set is prepared.');
    mode.current = 'idle';
    dispatch(sensorSessionActions.sensorSetProcessing());
    await stopStream();
    const metrics = controller.current.finalize();
    dispatch(sensorSessionActions.sensorSetProcessed(metrics));
    return metrics;
  }, [dispatch, stopStream]);

  const accept = useCallback((confirmedReps = session.confirmedRepCount) => {
    if (!session.target || !session.metrics || confirmedReps === null) return;
    dispatch(sensorSessionActions.sensorRepCountCorrected(confirmedReps));
    dispatch(saveSensorSetResult({
      exerciseId: session.target.exerciseId, setId: session.target.setId,
      confirmedReps, metrics: {
        ...session.metrics,
        manualRepOverride: confirmedReps === session.metrics.acceptedReps ? undefined : confirmedReps,
        confirmedVolumeKg: session.metrics.enteredWeightKg === null ? null : session.metrics.enteredWeightKg * confirmedReps,
        validForProgression: confirmedReps === session.metrics.acceptedReps && session.metrics.validForProgression,
        invalidationReasons: confirmedReps === session.metrics.acceptedReps
          ? session.metrics.invalidationReasons
          : Array.from(new Set([...session.metrics.invalidationReasons, 'manual-review-required' as const])),
      },
    }));
    dispatch(sensorSessionActions.sensorSetAccepted());
    dispatch(sensorSessionActions.sensorSetSaved());
  }, [dispatch, session]);

  const correct = useCallback((confirmedReps: number) => {
    dispatch(sensorSessionActions.sensorRepCountCorrected(confirmedReps));
  }, [dispatch]);

  const manualFallback = useCallback(() => {
    if (session.target) dispatch(manualSetFallbackAction({ exerciseId: session.target.exerciseId, setId: session.target.setId }));
    dispatch(sensorSessionActions.sensorManualFallback());
    void stopStream();
  }, [dispatch, session.target, stopStream]);

  return { session, prepare, startCalibration, completeCalibration, startCapture, stopCapture, correct, accept, manualFallback, interrupt };
}
