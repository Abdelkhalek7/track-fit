import Constants from 'expo-constants';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useMobileImu } from '../../hooks/useMobileImu';
import { mobileImuAdapter } from '../../sensors/adapters/MobileImuAdapter';
import { SensorRecorder } from '../../sensors/recording/SensorRecorder';
import { SensorReplay } from '../../sensors/recording/SensorReplay';
import { deleteRecording, exportRecording, listRecordings, loadRecording, recoverInterruptedRecordings, saveRecording } from '../../sensors/recording/recordingStorage';
import { RecordingIndexEntry, SensorRecordingMetadata } from '../../sensors/types/recording.types';
import { MainStackParamList } from '../../types/navigation.types';

type Props = NativeStackScreenProps<MainStackParamList, 'Recordings'>;

export function RecordingsScreen({ navigation }: Props) {
  const imu = useMobileImu();
  const recorder = useRef(new SensorRecorder(mobileImuAdapter));
  const replay = useRef<SensorReplay | undefined>(undefined);
  const [recording, setRecording] = useState(false);
  const [sampleCount, setSampleCount] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [entries, setEntries] = useState<RecordingIndexEntry[]>([]);
  const [exerciseName, setExerciseName] = useState('Stationary test');
  const [placement, setPlacement] = useState('Phone rigidly mounted');
  const [orientation, setOrientation] = useState('Portrait, screen facing up');
  const [message, setMessage] = useState<string>();
  const [replayCount, setReplayCount] = useState(0);

  const refresh = useCallback(async () => setEntries(await listRecordings()), []);
  useEffect(() => {
    void recoverInterruptedRecordings()
      .then((count) => {
        if (count) setMessage(`Recovered ${count} interrupted recording${count === 1 ? '' : 's'}.`);
        return refresh();
      })
      .catch((error) => setMessage(error instanceof Error ? error.message : 'Unable to recover recordings.'));
  }, [refresh]);
  useEffect(() => {
    const activeRecorder = recorder.current;
    const timer = setInterval(() => {
      if (activeRecorder.isRecording) {
        setSampleCount(activeRecorder.sampleCount);
        setDurationMs(activeRecorder.durationMs);
      }
    }, 200);
    return () => {
      clearInterval(timer);
      if (activeRecorder.isRecording) {
        void activeRecorder.interrupt('Recording screen was closed before Stop & save.').then(saveRecording);
      }
      void replay.current?.stop();
    };
  }, []);

  const metadata = (): SensorRecordingMetadata => ({
    appVersion: Constants.expoConfig?.version ?? 'development',
    pipelineVersion: 'raw-v1',
    phoneModel: `${Platform.OS} physical device`,
    operatingSystem: Platform.OS,
    operatingSystemVersion: String(Platform.Version),
    source: 'mobile-imu',
    requestedIntervalMs: 10,
    exerciseName: exerciseName.trim() || undefined,
    placementDescription: placement,
    phoneOrientation: orientation,
    setType: 'noise',
  });

  const startRecording = async () => {
    try {
      setMessage(undefined);
      if (mobileImuAdapter.getState() !== 'STREAMING') await imu.start(10);
      if (mobileImuAdapter.getState() !== 'STREAMING') throw new Error(`Sensor did not start (${mobileImuAdapter.getState()}).`);
      await recorder.current.start(metadata());
      setSampleCount(0);
      setDurationMs(0);
      setRecording(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to start recording.');
    }
  };

  const stopRecording = async () => {
    try {
      const result = await recorder.current.finalize();
      await saveRecording(result);
      setRecording(false);
      setMessage(`Saved ${result.integrity.sampleCount} samples (${result.recordingId}).`);
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save recording.');
    }
  };

  const replayRecording = async (entry: RecordingIndexEntry, mode: 'immediate' | 'speed' | 'step') => {
    await replay.current?.stop();
    const recordingData = await loadRecording(entry.recordingId);
    const adapter = new SensorReplay(recordingData);
    replay.current = adapter;
    setReplayCount(0);
    adapter.subscribe(() => setReplayCount((count) => count + 1));
    await adapter.startReplay(mode === 'speed' ? { kind: 'speed', multiplier: 4 } : { kind: mode });
    setMessage(mode === 'step' ? 'Step replay ready. Tap Step to emit samples.' : `Replay started: ${mode}.`);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}><Ionicons name="chevron-back" size={22} color={Colors.textPrimary} /></TouchableOpacity>
        <View><Text style={styles.title}>IMU Recordings</Text><Text style={styles.subtitle}>Capture deterministic raw fixtures</Text></View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {message && <Text style={styles.message}>{message}</Text>}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>New recording</Text>
          <Field label="Exercise / dataset" value={exerciseName} onChangeText={setExerciseName} />
          <Field label="Placement" value={placement} onChangeText={setPlacement} />
          <Field label="Orientation" value={orientation} onChangeText={setOrientation} />
          <Info label="Sensor state" value={imu.state} />
          <Info label="Samples / duration" value={`${sampleCount} / ${(durationMs / 1000).toFixed(1)} s`} />
          <View style={styles.actions}>
            {!recording
              ? <Button label="Start recording" primary onPress={() => void startRecording()} />
              : <><Button label="Rep marker" onPress={() => { try { recorder.current.addRepMarker(); } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to add marker.'); } }} /><Button label="Stop & save" primary onPress={() => void stopRecording()} /></>}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Saved recordings</Text>
          <Info label="Replay samples emitted" value={`${replayCount}`} />
          {entries.length === 0 && <Text style={styles.empty}>No recordings yet.</Text>}
          {entries.map((entry) => (
            <View key={entry.recordingId} style={styles.recording}>
              <Text style={styles.recordingName}>{entry.exerciseName || 'Untitled recording'}</Text>
              <Text style={styles.recordingMeta}>{entry.sampleCount} samples · {(entry.durationMs / 1000).toFixed(1)} s · {entry.complete ? 'complete' : 'interrupted'}</Text>
              <View style={styles.actions}>
                <Button label="Immediate" onPress={() => void replayRecording(entry, 'immediate')} />
                <Button label="4×" onPress={() => void replayRecording(entry, 'speed')} />
                <Button label="Step mode" onPress={() => void replayRecording(entry, 'step')} />
                <Button label="Step" onPress={() => replay.current?.step()} />
                <Button label="Export" onPress={() => void exportRecording(entry.recordingId).then((message) => Share.share({ message }))} />
                <Button label="Delete" danger onPress={() => void deleteRecording(entry.recordingId).then(refresh)} />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, value, onChangeText }: { label: string; value: string; onChangeText: (value: string) => void }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} style={styles.input} placeholderTextColor={Colors.textMuted} /></View>;
}
function Info({ label, value }: { label: string; value: string }) { return <View style={styles.info}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View>; }
function Button({ label, onPress, primary, danger }: { label: string; onPress: () => void; primary?: boolean; danger?: boolean }) {
  return <TouchableOpacity onPress={onPress} style={[styles.button, primary && styles.primary, danger && styles.danger]}><Text style={styles.buttonText}>{label}</Text></TouchableOpacity>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: 8 },
  iconButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  title: { color: Colors.textPrimary, fontSize: 21, fontWeight: '700' },
  subtitle: { color: Colors.textSecondary, fontSize: 12 },
  content: { padding: 16, paddingBottom: 48, gap: 14 },
  message: { color: Colors.primary, backgroundColor: `${Colors.primary}18`, padding: 12, borderRadius: 10 },
  card: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 14, padding: 14, gap: 10 },
  cardTitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: '700' },
  field: { gap: 5 },
  label: { color: Colors.textSecondary, fontSize: 12 },
  input: { color: Colors.textPrimary, backgroundColor: Colors.surfaceAlt, borderRadius: 8, paddingHorizontal: 11, paddingVertical: 9 },
  info: { flexDirection: 'row', justifyContent: 'space-between' },
  value: { color: Colors.textPrimary, fontSize: 12, fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  button: { backgroundColor: Colors.surfaceAlt, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 8 },
  primary: { backgroundColor: Colors.primary },
  danger: { backgroundColor: `${Colors.danger}CC` },
  buttonText: { color: Colors.textPrimary, fontWeight: '600', fontSize: 12 },
  empty: { color: Colors.textMuted, paddingVertical: 12 },
  recording: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 11, gap: 6 },
  recordingName: { color: Colors.textPrimary, fontWeight: '600' },
  recordingMeta: { color: Colors.textSecondary, fontSize: 11 },
});
