import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { mobileImuAdapter } from '../sensors/adapters/MobileImuAdapter';
import { SENSOR_UI_UPDATE_INTERVAL_MS } from '../sensors/constants';
import { SamplingDiagnostics, SamplingSnapshot } from '../sensors/diagnostics/SamplingDiagnostics';
import { AcquisitionState, RawImuSample } from '../sensors/types/sensor.types';

const diagnostics = new SamplingDiagnostics();

export function useMobileImu() {
  const latestSample = useRef<RawImuSample | undefined>(undefined);
  const lastSampleAt = useRef<number | undefined>(undefined);
  const [state, setState] = useState<AcquisitionState>(mobileImuAdapter.getState());
  const [permission, setPermission] = useState<'unknown' | 'granted' | 'denied'>('unknown');
  const [snapshot, setSnapshot] = useState<SamplingSnapshot>(() => diagnostics.snapshot());
  const [visibleSample, setVisibleSample] = useState<RawImuSample>();
  const [lastSampleAgeMs, setLastSampleAgeMs] = useState<number>();
  const [warning, setWarning] = useState<string>();

  useEffect(() => {
    const sampleSubscription = mobileImuAdapter.subscribe((sample) => {
      latestSample.current = sample;
      lastSampleAt.current = Date.now();
      diagnostics.add(sample);
    });
    const lifecycleSubscription = mobileImuAdapter.subscribeToLifecycle((event) => {
      setState(event.state);
      if (event.error) setWarning(event.error.message);
    });
    const timer = setInterval(() => {
      setSnapshot(diagnostics.snapshot());
      setVisibleSample(latestSample.current);
      setLastSampleAgeMs(lastSampleAt.current ? Date.now() - lastSampleAt.current : undefined);
    }, SENSOR_UI_UPDATE_INTERVAL_MS);
    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active' && mobileImuAdapter.getState() === 'STREAMING') {
        void mobileImuAdapter.stop();
        setWarning('Capture stopped in the background. Start a new stream before testing.');
      }
    });

    return () => {
      clearInterval(timer);
      appStateSubscription.remove();
      sampleSubscription.unsubscribe();
      lifecycleSubscription.unsubscribe();
      void mobileImuAdapter.stop();
    };
  }, []);

  const checkAvailability = useCallback(async () => {
    setWarning(undefined);
    return mobileImuAdapter.isAvailable();
  }, []);

  const requestPermission = useCallback(async () => {
    setWarning(undefined);
    const granted = await mobileImuAdapter.requestPermission();
    setPermission(granted ? 'granted' : 'denied');
    return granted;
  }, []);

  const start = useCallback(async (requestedIntervalMs: number) => {
    setWarning(undefined);
    await mobileImuAdapter.start({ requestedIntervalMs });
  }, []);

  const stop = useCallback(() => mobileImuAdapter.stop(), []);
  const clear = useCallback(() => {
    diagnostics.clear();
    latestSample.current = undefined;
    lastSampleAt.current = undefined;
    setVisibleSample(undefined);
    setSnapshot(diagnostics.snapshot());
  }, []);

  return { state, permission, snapshot, sample: visibleSample, lastSampleAgeMs, warning, checkAvailability, requestPermission, start, stop, clear };
}
