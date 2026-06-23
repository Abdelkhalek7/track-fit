import React, { useEffect } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { SensorSetTarget } from '../../features/sensor-session/sensorSession.types';
import { useSensorSet } from '../../hooks/useSensorSet';

interface Props { visible: boolean; target: SensorSetTarget | null; onClose: () => void }

export function SensorSetModal({ visible, target, onClose }: Props) {
  const sensor = useSensorSet();
  useEffect(() => { if (visible && target) sensor.prepare(target); }, [visible, target]); // eslint-disable-line react-hooks/exhaustive-deps
  const { session } = sensor;
  const closeWithFallback = () => { sensor.manualFallback(); onClose(); };
  const action = async () => {
    if (session.status === 'PREPARING') await sensor.startCalibration();
    else if (session.status === 'CALIBRATING') sensor.completeCalibration();
    else if (session.status === 'READY') sensor.startCapture();
    else if (session.status === 'CAPTURING') await sensor.stopCapture();
  };
  const labels: Partial<Record<typeof session.status, string>> = {
    PREPARING: 'Start calibration', CALIBRATING: 'Finish calibration', READY: 'Start set', CAPTURING: 'Stop set',
  };
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={closeWithFallback}>
    <View style={styles.backdrop}><View style={styles.sheet}>
      <Text style={styles.title}>Phone sensor set</Text>
      <Text style={styles.status}>{session.status.replaceAll('_', ' ')}</Text>
      {session.status === 'CALIBRATING' && <Text style={styles.help}>Keep the phone securely mounted and remain still for at least 2 seconds.</Text>}
      {session.status === 'CAPTURING' && <Text style={styles.count}>{session.acceptedRepCount}</Text>}
      {session.status === 'PREPARING' && session.calibrationRejectionReasons.length > 0 &&
        <Text style={styles.warning}>Calibration failed: {session.calibrationRejectionReasons.join(', ')}</Text>}
      {session.status === 'INTERRUPTED' && <Text style={styles.warning}>{session.interruptionReason}</Text>}
      {session.status === 'REVIEW_REQUIRED' && session.metrics && <>
        <Text style={styles.count}>{session.confirmedRepCount}</Text>
        <Text style={styles.help}>{session.metrics.acceptedReps} accepted · {session.metrics.rejectedCandidates} rejected · {Math.round(session.metrics.confidence * 100)}% confidence</Text>
        <View style={styles.correction}>
          <TouchableOpacity style={styles.smallButton} onPress={() => sensor.correct(Math.max(0, (session.confirmedRepCount ?? 0) - 1))}><Text>−</Text></TouchableOpacity>
          <Text style={styles.help}>Correct result</Text>
          <TouchableOpacity style={styles.smallButton} onPress={() => sensor.correct((session.confirmedRepCount ?? 0) + 1)}><Text>+</Text></TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.primary} onPress={() => { sensor.accept(); onClose(); }}><Text style={styles.primaryText}>Accept and save</Text></TouchableOpacity>
      </>}
      {labels[session.status] && <TouchableOpacity style={styles.primary} onPress={() => void action()}><Text style={styles.primaryText}>{labels[session.status]}</Text></TouchableOpacity>}
      <TouchableOpacity style={styles.secondary} onPress={closeWithFallback}><Text style={styles.secondaryText}>Continue manually</Text></TouchableOpacity>
    </View></View>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 14 },
  title: { fontSize: 22, fontWeight: '800', color: '#171717' }, status: { color: '#4d8eff', fontWeight: '800' },
  help: { color: '#666', textAlign: 'center' }, warning: { color: '#b42318', backgroundColor: '#fff1f0', padding: 12, borderRadius: 10 },
  count: { fontSize: 64, fontWeight: '900', textAlign: 'center', color: '#171717' },
  primary: { backgroundColor: '#4d8eff', padding: 15, borderRadius: 12, alignItems: 'center' }, primaryText: { color: '#fff', fontWeight: '800' },
  secondary: { padding: 12, alignItems: 'center' }, secondaryText: { color: '#555', fontWeight: '700' },
  correction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18 },
  smallButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#f0f3f9', alignItems: 'center', justifyContent: 'center' },
});
