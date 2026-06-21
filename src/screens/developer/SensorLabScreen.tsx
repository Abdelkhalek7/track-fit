import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useMobileImu } from '../../hooks/useMobileImu';
import { SUPPORTED_IMU_INTERVALS_MS } from '../../sensors/constants';
import { Vector3 } from '../../sensors/types/sensor.types';
import { MainStackParamList } from '../../types/navigation.types';

type Props = NativeStackScreenProps<MainStackParamList, 'SensorLab'>;
const number = (value?: number, digits = 2) => value === undefined ? '—' : value.toFixed(digits);
const vectorText = (value?: Vector3) => value ? `${number(value.x)}  ${number(value.y)}  ${number(value.z)}` : '—';

export function SensorLabScreen({ navigation }: Props) {
  const imu = useMobileImu();
  const [intervalMs, setIntervalMs] = useState<number>(10);
  const accelerationMagnitude = imu.sample
    ? Math.hypot(imu.sample.acceleration.x, imu.sample.acceleration.y, imu.sample.acceleration.z)
    : undefined;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <Ionicons name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>Sensor Lab</Text>
          <Text style={styles.subtitle}>Raw phone IMU acquisition</Text>
        </View>
        <TouchableOpacity style={styles.recordingsButton} onPress={() => navigation.navigate('Recordings')}>
          <Text style={styles.recordingsButtonText}>Recordings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.processingButton} onPress={() => navigation.navigate('ProcessingLab')}>
          <Text style={styles.recordingsButtonText}>Process</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.note}>Rigidly mount the phone and record its orientation. Keep the app foregrounded; backgrounding intentionally stops capture.</Text>
        {imu.warning && <Text style={styles.warning}>{imu.warning}</Text>}

        <Section title="Acquisition">
          <Row label="State" value={imu.state} />
          <Row label="Permission" value={imu.permission} />
          <Row label="Requested rate" value={`${number(1000 / intervalMs, 0)} Hz (${intervalMs} ms)`} />
          <Row label="Observed rate" value={`${number(imu.snapshot.observedRateHz, 1)} Hz`} />
          <Row label="Last sample" value={imu.lastSampleAgeMs === undefined ? '—' : `${imu.lastSampleAgeMs} ms ago`} />
          <View style={styles.selector}>
            {SUPPORTED_IMU_INTERVALS_MS.map((value) => (
              <TouchableOpacity key={value} onPress={() => setIntervalMs(value)} style={[styles.chip, intervalMs === value && styles.chipActive]}>
                <Text style={[styles.chipText, intervalMs === value && styles.chipTextActive]}>{value} ms</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.actions}>
            <Button label="Check" onPress={() => void imu.checkAvailability()} />
            <Button label="Permission" onPress={() => void imu.requestPermission()} />
            <Button label="Settings" onPress={() => void Linking.openSettings()} />
            <Button label="Start" onPress={() => void imu.start(intervalMs)} primary />
            <Button label="Stop" onPress={() => void imu.stop()} />
            <Button label="Clear" onPress={imu.clear} />
          </View>
        </Section>

        <Section title="Timing diagnostics">
          <Row label="Samples in window" value={`${imu.snapshot.sampleCount}`} />
          <Row label="Mean / median" value={`${number(imu.snapshot.meanIntervalMs)} / ${number(imu.snapshot.medianIntervalMs)} ms`} />
          <Row label="Min / max" value={`${number(imu.snapshot.minIntervalMs)} / ${number(imu.snapshot.maxIntervalMs)} ms`} />
          <Row label="p95 / std dev" value={`${number(imu.snapshot.p95IntervalMs)} / ${number(imu.snapshot.intervalStdDevMs)} ms`} />
          <Row label="Duplicate / backward" value={`${imu.snapshot.duplicateTimestamps} / ${imu.snapshot.backwardTimestamps}`} />
          <Row label="Missing optional fields" value={`${imu.snapshot.missingFields}`} />
          <Row label="Comparable clock lag" value={imu.snapshot.meanCallbackLagMs === undefined ? 'n/a' : `${number(imu.snapshot.meanCallbackLagMs)} ms`} />
        </Section>

        <Section title="Live values (X  Y  Z)">
          <Row label="Acceleration m/s²" value={vectorText(imu.sample?.acceleration)} />
          <Row label="With gravity m/s²" value={vectorText(imu.sample?.accelerationIncludingGravity)} />
          <Row label="Rotation deg/s" value={vectorText(imu.sample?.rotationRate)} />
          <Row label="Orientation rad" value={imu.sample?.orientation ? `${number(imu.sample.orientation.alpha)}  ${number(imu.sample.orientation.beta)}  ${number(imu.sample.orientation.gamma)}` : '—'} />
          <Row label="Acceleration magnitude" value={number(accelerationMagnitude)} />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>;
}
function Row({ label, value }: { label: string; value: string }) {
  return <View style={styles.row}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View>;
}
function Button({ label, onPress, primary }: { label: string; onPress: () => void; primary?: boolean }) {
  return <TouchableOpacity onPress={onPress} style={[styles.button, primary && styles.buttonPrimary]}><Text style={styles.buttonText}>{label}</Text></TouchableOpacity>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomColor: Colors.border, borderBottomWidth: 1 },
  iconButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerCopy: { marginLeft: 8 },
  recordingsButton: { marginLeft: 'auto', backgroundColor: Colors.surfaceAlt, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 8 },
  processingButton: { backgroundColor: Colors.surfaceAlt, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 8 },
  recordingsButtonText: { color: Colors.primary, fontSize: 12, fontWeight: '600' },
  title: { color: Colors.textPrimary, fontSize: 22, fontWeight: '700' },
  subtitle: { color: Colors.textSecondary, fontSize: 12 },
  content: { padding: 16, paddingBottom: 48, gap: 14 },
  note: { color: Colors.textSecondary, lineHeight: 19, fontSize: 13 },
  warning: { color: Colors.warning, backgroundColor: `${Colors.warning}18`, padding: 12, borderRadius: 10 },
  section: { backgroundColor: Colors.surface, borderColor: Colors.border, borderWidth: 1, borderRadius: 14, padding: 14 },
  sectionTitle: { color: Colors.textPrimary, fontWeight: '700', fontSize: 16, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 6 },
  label: { color: Colors.textSecondary, flex: 1, fontSize: 12 },
  value: { color: Colors.textPrimary, flex: 1.3, textAlign: 'right', fontVariant: ['tabular-nums'], fontSize: 12 },
  selector: { flexDirection: 'row', gap: 8, marginTop: 12 },
  chip: { borderRadius: 8, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 13, paddingVertical: 8 },
  chipActive: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}22` },
  chipText: { color: Colors.textSecondary, fontSize: 12 },
  chipTextActive: { color: Colors.primary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  button: { backgroundColor: Colors.surfaceAlt, borderRadius: 8, paddingHorizontal: 13, paddingVertical: 9 },
  buttonPrimary: { backgroundColor: Colors.primary },
  buttonText: { color: Colors.textPrimary, fontWeight: '600', fontSize: 12 },
});
