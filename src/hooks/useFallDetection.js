import { useEffect, useRef, useState } from 'react';
import { Accelerometer } from 'expo-sensors';

const FALL_THRESHOLD = 2.5; // G-force threshold
const SUBSCRIPTION_INTERVAL = 100; // ms

export default function useFallDetection(onFallDetected, enabled = true) {
  const [acceleration, setAcceleration] = useState({ x: 0, y: 0, z: 0 });
  const subscriptionRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      unsubscribe();
      return;
    }

    Accelerometer.setUpdateInterval(SUBSCRIPTION_INTERVAL);

    subscriptionRef.current = Accelerometer.addListener((data) => {
      setAcceleration(data);

      const magnitude = Math.sqrt(data.x ** 2 + data.y ** 2 + data.z ** 2);
      if (magnitude > FALL_THRESHOLD) {
        onFallDetected(data);
      }
    });

    return () => unsubscribe();
  }, [enabled]);

  function unsubscribe() {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
  }

  return { acceleration };
}
