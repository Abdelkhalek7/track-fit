import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { calibrateMovementAxis, calibrateStationary } from '../../sensors/pipeline/calibration';
import { DEFAULT_FILTER_CONFIGURATION } from '../../sensors/pipeline/filterConfiguration';
import { PreprocessingPipeline } from '../../sensors/pipeline/preprocessingPipeline';
import { segmentRepetitions } from '../../sensors/pipeline/motionSegmentation';
import { magnitude, subtract } from '../../sensors/pipeline/vectorMath';
import { EXERCISE_SENSOR_PROFILES } from '../../sensors/profiles/exerciseProfiles';
import { listRecordings, loadRecording } from '../../sensors/recording/recordingStorage';
import { RecordingIndexEntry } from '../../sensors/types/recording.types';
import { MainStackParamList } from '../../types/navigation.types';

type Props = NativeStackScreenProps<MainStackParamList, 'ProcessingLab'>;
const CUTOFFS = [5, 8, 10, 12, 15];
interface Result {
  calibration: string;
  samples: number;
  interpolated: number;
  modified: number;
  discontinuities: number;
  rawRms: number;
  filteredRms: number;
  delayMs: number;
  acceptedReps: number;
  rejectedReps: number;
  rejectionReasons: string;
}

export function ProcessingLabScreen({ navigation }: Props) {
  const [entries, setEntries] = useState<RecordingIndexEntry[]>([]);
  const [cutoff, setCutoff] = useState(8);
  const [result, setResult] = useState<Result>();
  const [message, setMessage] = useState<string>();
  useEffect(() => { void listRecordings().then(setEntries); }, []);

  const analyze = async (entry: RecordingIndexEntry) => {
    try {
      setMessage(undefined);
      const recording = await loadRecording(entry.recordingId);
      const startedAt = recording.samples[0]?.sensorTimestampMs ?? 0;
      const window = recording.samples.filter((sample) => sample.sensorTimestampMs <= startedAt + 3000);
      const calibration = calibrateStationary(window);
      if (!calibration.valid) {
        setResult(undefined);
        setMessage(`Calibration rejected: ${calibration.rejectionReasons.join(', ')}`);
        return;
      }
      const demonstration = recording.samples.filter((sample) => sample.sensorTimestampMs > startedAt + 3000);
      const hasDemonstrationMotion = demonstration.some((sample) => magnitude(subtract(sample.acceleration, calibration.accelerometerBias)) > 0.5);
      const calibrated = hasDemonstrationMotion ? calibrateMovementAxis(demonstration, calibration) : calibration;
      if (!calibrated.valid) {
        setResult(undefined);
        setMessage(`Movement-axis calibration rejected: ${calibrated.rejectionReasons.join(', ')}`);
        return;
      }
      const configuration = {
        ...DEFAULT_FILTER_CONFIGURATION,
        segmentationCutoffHz: cutoff,
        metricCutoffHz: Math.min(15, cutoff + 4),
      };
      const pipeline = new PreprocessingPipeline(calibrated, configuration);
      const processed = pipeline.process(recording.samples);
      const profile = EXERCISE_SENSOR_PROFILES[recording.metadata.exerciseId || 'machine-chest-press']
        ?? EXERCISE_SENSOR_PROFILES['machine-chest-press'];
      const candidates = segmentRepetitions(processed, profile, calibrated);
      const rms = (values: number[]) => values.length ? Math.sqrt(values.reduce((sum, value) => sum + value * value, 0) / values.length) : 0;
      setResult({
        calibration: `${(calibrated.quality * 100).toFixed(0)}% quality · ${calibrated.observedRateHz.toFixed(1)} Hz${calibrated.axisConfidence !== undefined ? ` · axis ${(calibrated.axisConfidence * 100).toFixed(0)}%` : ''}`,
        samples: processed.length,
        interpolated: processed.filter((sample) => sample.interpolated).length,
        modified: processed.filter((sample) => sample.modifiedBySpikeFilter).length,
        discontinuities: processed.filter((sample) => sample.discontinuityBefore).length,
        rawRms: rms(recording.samples.map((sample) => sample.acceleration.z - calibration.accelerometerBias.z)),
        filteredRms: rms(processed.map((sample) => sample.primaryAcceleration)),
        delayMs: pipeline.estimatedSegmentationDelayMs,
        acceptedReps: candidates.filter((candidate) => candidate.accepted).length,
        rejectedReps: candidates.filter((candidate) => !candidate.accepted).length,
        rejectionReasons: [...new Set(candidates.flatMap((candidate) => candidate.rejectionReasons))].join(', ') || 'None',
      });
      setMessage(`Analyzed ${entry.exerciseName || entry.recordingId}.`);
    } catch (error) {
      setResult(undefined);
      setMessage(error instanceof Error ? error.message : 'Unable to process recording.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}><Ionicons name="chevron-back" size={22} color={Colors.textPrimary} /></TouchableOpacity>
        <View><Text style={styles.title}>Processing Lab</Text><Text style={styles.subtitle}>Calibration and preprocessing v1</Text></View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Segmentation cutoff</Text>
          <View style={styles.actions}>{CUTOFFS.map((value) => <Button key={value} label={`${value} Hz`} active={cutoff === value} onPress={() => setCutoff(value)} />)}</View>
        </View>
        {message && <Text style={styles.message}>{message}</Text>}
        {result && <View style={styles.card}>
          <Text style={styles.cardTitle}>Latest result</Text>
          <Row label="Calibration" value={result.calibration} />
          <Row label="Processed samples" value={`${result.samples}`} />
          <Row label="Interpolated / modified" value={`${result.interpolated} / ${result.modified}`} />
          <Row label="Discontinuities" value={`${result.discontinuities}`} />
          <Row label="Raw / filtered RMS" value={`${result.rawRms.toFixed(3)} / ${result.filteredRms.toFixed(3)}`} />
          <Row label="Estimated delay" value={`${result.delayMs.toFixed(1)} ms`} />
          <Row label="Accepted / rejected reps" value={`${result.acceptedReps} / ${result.rejectedReps}`} />
          <Row label="Rejection reasons" value={result.rejectionReasons} />
        </View>}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recordings</Text>
          {!entries.length && <Text style={styles.muted}>Create a stationary recording first.</Text>}
          {entries.map((entry) => <TouchableOpacity key={entry.recordingId} style={styles.recording} onPress={() => void analyze(entry)}>
            <View><Text style={styles.name}>{entry.exerciseName || 'Untitled'}</Text><Text style={styles.muted}>{entry.sampleCount} samples · {(entry.durationMs / 1000).toFixed(1)} s</Text></View>
            <Ionicons name="play" size={18} color={Colors.primary} />
          </TouchableOpacity>)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) { return <View style={styles.row}><Text style={styles.muted}>{label}</Text><Text style={styles.value}>{value}</Text></View>; }
function Button({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) { return <TouchableOpacity onPress={onPress} style={[styles.button, active && styles.active]}><Text style={[styles.buttonText, active && styles.activeText]}>{label}</Text></TouchableOpacity>; }
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: 8 },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { color: Colors.textPrimary, fontSize: 21, fontWeight: '700' },
  subtitle: { color: Colors.textSecondary, fontSize: 12 },
  content: { padding: 16, paddingBottom: 48, gap: 14 },
  card: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 14, padding: 14, gap: 10 },
  cardTitle: { color: Colors.textPrimary, fontWeight: '700', fontSize: 16 },
  actions: { flexDirection: 'row', gap: 7, flexWrap: 'wrap' },
  button: { backgroundColor: Colors.surfaceAlt, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 8 },
  active: { backgroundColor: `${Colors.primary}33`, borderWidth: 1, borderColor: Colors.primary },
  buttonText: { color: Colors.textSecondary, fontSize: 12 },
  activeText: { color: Colors.primary },
  message: { color: Colors.primary, backgroundColor: `${Colors.primary}18`, padding: 12, borderRadius: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  value: { color: Colors.textPrimary, fontSize: 12, textAlign: 'right' },
  muted: { color: Colors.textSecondary, fontSize: 12 },
  recording: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 10 },
  name: { color: Colors.textPrimary, fontWeight: '600' },
});
