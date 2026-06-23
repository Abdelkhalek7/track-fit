import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { CalibrationResult } from '../../sensors/types/calibration.types';
import type { SensorSetMetrics } from '../../sensors/types/metrics.types';
import type { SensorSessionState, SensorSetTarget } from './sensorSession.types';

export const initialSensorSessionState: SensorSessionState = {
  status: 'IDLE', target: null, acceptedRepCount: 0, calibrationQuality: null,
  calibrationRejectionReasons: [], warnings: [], metrics: null,
  confirmedRepCount: null, interruptionReason: null,
};

const slice = createSlice({
  name: 'sensorSession',
  initialState: initialSensorSessionState,
  reducers: {
    prepareSensorSet: (_state, action: PayloadAction<SensorSetTarget>) => ({
      ...initialSensorSessionState, status: 'PREPARING' as const, target: action.payload,
    }),
    calibrationStarted(state) {
      if (state.status === 'PREPARING' || state.status === 'INTERRUPTED') state.status = 'CALIBRATING';
    },
    calibrationCompleted(state, action: PayloadAction<Pick<CalibrationResult, 'valid' | 'quality' | 'rejectionReasons'>>) {
      if (state.status !== 'CALIBRATING') return;
      state.calibrationQuality = action.payload.quality;
      state.calibrationRejectionReasons = action.payload.rejectionReasons;
      state.status = action.payload.valid ? 'READY' : 'PREPARING';
    },
    sensorSetStarted(state) {
      if (state.status === 'READY') { state.status = 'CAPTURING'; state.acceptedRepCount = 0; }
    },
    sensorRepCountUpdated(state, action: PayloadAction<number>) {
      if (state.status === 'CAPTURING') state.acceptedRepCount = Math.max(state.acceptedRepCount, action.payload);
    },
    sensorWarningRaised(state, action: PayloadAction<string>) {
      if (!state.warnings.includes(action.payload)) state.warnings.push(action.payload);
    },
    sensorSetProcessing(state) { if (state.status === 'CAPTURING') state.status = 'PROCESSING'; },
    sensorSetProcessed(state, action: PayloadAction<SensorSetMetrics>) {
      if (state.status !== 'PROCESSING') return;
      state.metrics = action.payload;
      state.acceptedRepCount = action.payload.acceptedReps;
      state.confirmedRepCount = action.payload.acceptedReps;
      state.status = 'REVIEW_REQUIRED';
    },
    sensorRepCountCorrected(state, action: PayloadAction<number>) {
      if (state.status === 'REVIEW_REQUIRED') state.confirmedRepCount = Math.max(0, Math.round(action.payload));
    },
    sensorSetAccepted(state) { if (state.status === 'REVIEW_REQUIRED') state.status = 'ACCEPTED'; },
    sensorSetSaved(state) { if (state.status === 'ACCEPTED') state.status = 'SAVED'; },
    sensorSessionInterrupted(state, action: PayloadAction<string>) {
      if (state.status !== 'IDLE' && state.status !== 'SAVED') {
        state.status = 'INTERRUPTED'; state.interruptionReason = action.payload;
      }
    },
    sensorManualFallback(state) { state.status = 'MANUAL_FALLBACK'; state.metrics = null; },
    sensorSessionReset: () => initialSensorSessionState,
  },
});

export const sensorSessionActions = slice.actions;
export default slice.reducer;
