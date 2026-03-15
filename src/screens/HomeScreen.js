import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useFallDetection from '../hooks/useFallDetection';
import { getCurrentLocation } from '../services/locationService';
import { sendFallAlert } from '../services/smsService';
import { callEmergencyServices } from '../services/emergencyCallService';
import {
  announceFallDetected,
  announceAlertsSent,
  announceMonitoringStarted,
  announceMonitoringStopped,
} from '../services/voiceService';
import {
  registerBackgroundTask,
  unregisterBackgroundTask,
  BACKGROUND_FALL_DETECTED_KEY,
} from '../services/backgroundService';
import FallCountdownModal from './FallCountdownModal';

export default function HomeScreen({ navigation, contacts }) {
  const [monitoring, setMonitoring] = useState(false);
  const [lastFall, setLastFall] = useState(null);
  const [alertSent, setAlertSent] = useState(false);
  const [showCountdown, setShowCountdown] = useState(false);

  // Check for falls detected while app was in background
  useFocusEffect(
    useCallback(() => {
      checkForBackgroundFall();
    }, [])
  );

  async function checkForBackgroundFall() {
    try {
      const detected = await AsyncStorage.getItem(BACKGROUND_FALL_DETECTED_KEY);
      if (detected === 'true') {
        await AsyncStorage.removeItem(BACKGROUND_FALL_DETECTED_KEY);
        triggerFallFlow();
      }
    } catch (_) {}
  }

  function triggerFallFlow() {
    const now = new Date();
    setLastFall(now.toLocaleTimeString());
    setAlertSent(false);
    announceFallDetected();
    setShowCountdown(true);
  }

  const handleFallDetected = useCallback(() => {
    triggerFallFlow();
  }, []);

  useFallDetection(handleFallDetected, monitoring);

  async function handleCountdownExpired() {
    setShowCountdown(false);
    const location = await getCurrentLocation();
    const sent = await sendFallAlert(contacts || [], location);
    if (sent) {
      setAlertSent(true);
      announceAlertsSent();
    }
  }

  function handleCountdownCancel() {
    setShowCountdown(false);
  }

  async function toggleMonitoring() {
    const next = !monitoring;
    setMonitoring(next);
    if (next) {
      announceMonitoringStarted();
      await registerBackgroundTask();
    } else {
      announceMonitoringStopped();
      await unregisterBackgroundTask();
    }
  }

  async function handleCall911() {
    Alert.alert('Call 911?', 'This will dial emergency services.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Call Now', style: 'destructive', onPress: () => callEmergencyServices() },
    ]);
  }

  return (
    <View style={styles.container}>
      <FallCountdownModal
        visible={showCountdown}
        onCancel={handleCountdownCancel}
        onExpired={handleCountdownExpired}
      />

      <Text style={styles.title}>FallGuard</Text>

      <View style={[styles.statusBadge, monitoring ? styles.active : styles.inactive]}>
        <Text style={styles.statusText}>
          {monitoring ? '🛡️ Monitoring Active' : 'Monitoring Off'}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.button, monitoring ? styles.stopButton : styles.startButton]}
        onPress={toggleMonitoring}
      >
        <Text style={styles.buttonText}>
          {monitoring ? 'Stop Monitoring' : 'Start Monitoring'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.emergencyButton} onPress={handleCall911}>
        <Text style={styles.emergencyText}>🚨 Call 911</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.supportButton}
        onPress={() => navigation.navigate('Support')}
      >
        <Text style={styles.supportText}>💬 AI Support Chat</Text>
      </TouchableOpacity>

      {lastFall && (
        <View style={styles.fallInfo}>
          <Text style={styles.lastFall}>Last fall detected: {lastFall}</Text>
          {alertSent && <Text style={styles.alertSent}>✓ Contacts notified</Text>}
        </View>
      )}

      <TouchableOpacity
        style={styles.settingsLink}
        onPress={() => navigation.navigate('Settings')}
      >
        <Text style={styles.settingsLinkText}>Manage Emergency Contacts →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5', padding: 24 },
  title: { fontSize: 36, fontWeight: 'bold', marginBottom: 24, color: '#1a1a2e' },
  statusBadge: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, marginBottom: 24 },
  active: { backgroundColor: '#4caf50' },
  inactive: { backgroundColor: '#9e9e9e' },
  statusText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  button: { width: '80%', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
  startButton: { backgroundColor: '#1a73e8' },
  stopButton: { backgroundColor: '#e53935' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  emergencyButton: { width: '80%', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 12, backgroundColor: '#b71c1c', borderWidth: 2, borderColor: '#e53935' },
  emergencyText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  supportButton: { width: '80%', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 20, backgroundColor: '#4a148c' },
  supportText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  fallInfo: { alignItems: 'center', marginBottom: 12 },
  lastFall: { color: '#666', marginBottom: 4 },
  alertSent: { color: '#4caf50', fontWeight: '600' },
  settingsLink: { marginTop: 8 },
  settingsLinkText: { color: '#1a73e8', fontSize: 16 },
});
