import * as Speech from 'expo-speech';

const VOICE_OPTIONS = {
  language: 'en-US',
  pitch: 1.0,
  rate: 0.9,
};

export function speak(text, options = {}) {
  Speech.stop();
  Speech.speak(text, { ...VOICE_OPTIONS, ...options });
}

export function stopSpeaking() {
  Speech.stop();
}

export async function announceFallDetected() {
  speak(
    'Fall detected. Alerting your emergency contacts and preparing to contact emergency services. Stay calm. Help is on the way.'
  );
}

export async function announceAlertsSent() {
  speak(
    'Your emergency contacts have been notified with your location. If you need emergency services, tap the call nine one one button. I am here to support you.'
  );
}

export function announceMonitoringStarted() {
  speak('FallGuard is now monitoring for falls. Stay safe.');
}

export function announceMonitoringStopped() {
  speak('Fall monitoring has been stopped.');
}

export function speakSupportMessage(text) {
  speak(text, { rate: 0.85 });
}
