import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Vibration,
  Dimensions,
} from 'react-native';

const COUNTDOWN_SECONDS = 30;
const { width } = Dimensions.get('window');

// Vibration pattern: 400ms on, 200ms off, repeat
const VIBRATION_PATTERN = [400, 200];

export default function FallCountdownModal({ visible, onCancel, onExpired }) {
  const [count, setCount] = useState(COUNTDOWN_SECONDS);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (visible) {
      setCount(COUNTDOWN_SECONDS);
      // Start repeating vibration alert
      Vibration.vibrate(VIBRATION_PATTERN, true);

      intervalRef.current = setInterval(() => {
        setCount((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            Vibration.cancel();
            onExpired();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
      Vibration.cancel();
    }

    return () => {
      clearInterval(intervalRef.current);
      Vibration.cancel();
    };
  }, [visible]);

  function handleCancel() {
    clearInterval(intervalRef.current);
    Vibration.cancel();
    onCancel();
  }

  // Color shifts from blue → orange → red as time runs out
  const urgencyColor =
    count <= 10 ? '#e53935' : count <= 20 ? '#ff9800' : '#1a73e8';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
    >
      <View style={styles.container}>
        <Text style={styles.header}>⚠️ Fall Detected!</Text>
        <Text style={styles.subheader}>Emergency alerts send in</Text>

        {/* Countdown circle */}
        <View style={[styles.circle, { borderColor: urgencyColor }]}>
          <Text style={[styles.countNumber, { color: urgencyColor }]}>
            {count}
          </Text>
          <Text style={[styles.secLabel, { color: urgencyColor }]}>
            seconds
          </Text>
        </View>

        <Text style={styles.instructions}>
          Press the button below if you are okay.{'\n'}
          Alerts will send automatically if you don't respond.
        </Text>

        {/* Big cancel button */}
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={handleCancel}
          activeOpacity={0.85}
        >
          <Text style={styles.cancelBtnText}>✓  CANCEL — I'M OKAY</Text>
        </TouchableOpacity>

        <Text style={styles.hint}>
          No response? Your emergency contacts will be notified.
        </Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  header: {
    fontSize: 34,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subheader: {
    fontSize: 19,
    color: '#b0b8d0',
    marginBottom: 40,
    textAlign: 'center',
  },
  circle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  countNumber: {
    fontSize: 72,
    fontWeight: '900',
    lineHeight: 80,
  },
  secLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: -4,
  },
  instructions: {
    fontSize: 16,
    color: '#b0b8d0',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  cancelBtn: {
    width: width - 64,
    backgroundColor: '#4caf50',
    paddingVertical: 22,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#4caf50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  cancelBtnText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  hint: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});
