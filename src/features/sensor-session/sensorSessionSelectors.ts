import type { RootState } from '../../store';

export const selectSensorSession = (state: RootState) => state.sensorSession;
export const selectSensorSetCanStart = (state: RootState) => state.sensorSession.status === 'READY';
export const selectSensorSetIsBusy = (state: RootState) =>
  ['CALIBRATING', 'CAPTURING', 'PROCESSING'].includes(state.sensorSession.status);
