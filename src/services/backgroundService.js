import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { Accelerometer } from 'expo-sensors';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const BACKGROUND_FALL_TASK = 'BACKGROUND_FALL_DETECTION';
export const BACKGROUND_FALL_DETECTED_KEY = '@fallguard_bg_fall_detected';

const FALL_THRESHOLD = 2.5; // G-force magnitude
const SAMPLE_DURATION_MS = 5000; // Sample accelerometer for 5 seconds per run

/**
 * Sample the accelerometer for SAMPLE_DURATION_MS and resolve true if
 * a fall-magnitude reading is detected.
 */
function sampleAccelerometerForFall() {
  return new Promise((resolve) => {
    let fallDetected = false;

    Accelerometer.setUpdateInterval(100);
    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      if (magnitude > FALL_THRESHOLD) {
        fallDetected = true;
      }
    });

    setTimeout(() => {
      subscription.remove();
      resolve(fallDetected);
    }, SAMPLE_DURATION_MS);
  });
}

// Task definition must be at module level so it runs on app startup
TaskManager.defineTask(BACKGROUND_FALL_TASK, async () => {
  try {
    const fallDetected = await sampleAccelerometerForFall();

    if (fallDetected) {
      // Store flag — HomeScreen picks this up next time the app is foregrounded
      await AsyncStorage.setItem(BACKGROUND_FALL_DETECTED_KEY, 'true');
      return BackgroundFetch.BackgroundFetchResult.NewData;
    }

    return BackgroundFetch.BackgroundFetchResult.NoData;
  } catch (error) {
    console.error('Background fall detection error:', error);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export async function registerBackgroundTask() {
  try {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_FALL_TASK);
    if (!isRegistered) {
      await BackgroundFetch.registerTaskAsync(BACKGROUND_FALL_TASK, {
        minimumInterval: 15, // seconds (iOS enforces ~15 min minimum in practice)
        stopOnTerminate: false,
        startOnBoot: true,
      });
    }
  } catch (error) {
    console.error('Failed to register background task:', error);
  }
}

export async function unregisterBackgroundTask() {
  try {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_FALL_TASK);
    if (isRegistered) {
      await BackgroundFetch.unregisterTaskAsync(BACKGROUND_FALL_TASK);
    }
  } catch (error) {
    console.error('Failed to unregister background task:', error);
  }
}
