export function migrateRecording(value: unknown): unknown {
  if (!value || typeof value !== 'object') throw new Error('Cannot migrate a non-object recording.');
  const version = (value as { schemaVersion?: unknown }).schemaVersion;
  if (version === 1) return value;
  throw new Error(`No migration is available for recording schema ${String(version)}.`);
}
