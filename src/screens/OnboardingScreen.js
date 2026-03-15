import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const ONBOARDING_KEY = '@fallguard_onboarded';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    icon: '🛡️',
    title: 'Welcome to FallGuard',
    description:
      "Your personal fall detection and emergency response companion. FallGuard monitors your movement 24/7 and automatically alerts your loved ones if you fall.",
  },
  {
    icon: '⏱️',
    title: '30-Second Safety Window',
    description:
      "When a fall is detected, a 30-second countdown begins. Simply tap Cancel if you're okay — no alert is sent unless you don't respond, preventing false alarms.",
  },
  {
    icon: '🔒',
    title: 'Permissions & Privacy',
    description:
      "FallGuard needs access to your location (to share with emergency contacts) and motion sensors (to detect falls). Your data is never sold. Tap Get Started to grant access.",
  },
];

export default function OnboardingScreen({ onComplete }) {
  const [slide, setSlide] = useState(0);
  const [busy, setBusy] = useState(false);

  const isLast = slide === SLIDES.length - 1;

  async function handleNext() {
    if (isLast) {
      await finishOnboarding();
    } else {
      setSlide((s) => s + 1);
    }
  }

  async function finishOnboarding() {
    setBusy(true);
    try {
      // Request foreground location first (required before background on iOS)
      const { status: fg } = await Location.requestForegroundPermissionsAsync();
      if (fg === 'granted') {
        await Location.requestBackgroundPermissionsAsync();
      }
    } catch (_) {
      // Permissions may not be available in the current environment
    }
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    setBusy(false);
    onComplete();
  }

  const current = SLIDES[slide];

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.content}>
        <Text style={styles.icon}>{current.icon}</Text>
        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.description}>{current.description}</Text>
      </View>

      <View style={styles.footer}>
        {/* Dot indicators */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === slide ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.btn, busy && styles.btnDisabled]}
          onPress={handleNext}
          disabled={busy}
          activeOpacity={0.8}
        >
          <Text style={styles.btnText}>
            {busy ? 'Setting up…' : isLast ? 'Get Started' : 'Next →'}
          </Text>
        </TouchableOpacity>

        {!isLast && (
          <TouchableOpacity onPress={finishOnboarding} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip setup</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
  },
  icon: {
    fontSize: 90,
    marginBottom: 36,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 18,
    lineHeight: 36,
  },
  description: {
    fontSize: 17,
    color: '#b0b8d0',
    textAlign: 'center',
    lineHeight: 26,
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 48,
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    marginBottom: 28,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  dotActive: {
    width: 28,
    backgroundColor: '#1a73e8',
  },
  dotInactive: {
    width: 8,
    backgroundColor: '#444',
  },
  btn: {
    width: width - 64,
    backgroundColor: '#1a73e8',
    paddingVertical: 17,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  btnDisabled: {
    opacity: 0.55,
  },
  btnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  skipBtn: {
    paddingVertical: 8,
  },
  skipText: {
    color: '#666',
    fontSize: 15,
  },
});
