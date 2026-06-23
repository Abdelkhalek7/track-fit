import { SensorRecording } from '../types/recording.types';
import { migrateRecording } from './recordingMigration';
import { validateRecording } from './recordingValidation';

export function encodeRecording(recording: SensorRecording): string {
  validateRecording(recording);
  return JSON.stringify(recording);
}

export function decodeRecording(encoded: string): SensorRecording {
  const migrated = migrateRecording(JSON.parse(encoded));
  validateRecording(migrated);
  return migrated;
}
