import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';

export const BACKGROUND_FALL_TASK = 'BACKGROUND_FALL_DETECTION';

TaskManager.defineTask(BACKGROUND_FALL_TASK, async () => {
  try {
    // Background monitoring logic here
    console.log('Background fall detection task running');
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch (error) {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export async function registerBackgroundTask() {
  try {
    await BackgroundFetch.registerTaskAsync(BACKGROUND_FALL_TASK, {
      minimumInterval: 15, // seconds
      stopOnTerminate: false,
      startOnBoot: true,
    });
    console.log('Background task registered');
  } catch (error) {
    console.error('Failed to register background task:', error);
  }
}

export async function unregisterBackgroundTask() {
  await BackgroundFetch.unregisterTaskAsync(BACKGROUND_FALL_TASK);
}
