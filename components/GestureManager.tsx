import React, { useEffect, useRef } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { router } from 'expo-router';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import * as Notifications from 'expo-notifications';
import { useSettings } from '@/contexts/SettingsContext';


const TRIGGER_DEBOUNCE_MS = 4000;

export default function GestureManager() {
  const { gestures } = useSettings();
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const lastTriggerRef = useRef<number>(0);
  const accelSubRef = useRef<any>(null);
  const gyroSubRef = useRef<any>(null);
  const notifResponseSubRef = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    notifResponseSubRef.current = Notifications.addNotificationResponseReceivedListener(() => {
      try {
        router.push('/emergency');
      } catch {}
    });
    return () => {
      if (notifResponseSubRef.current) {
        notifResponseSubRef.current.remove();
        notifResponseSubRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      appState.current = nextState;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (gestures.gesturesEnabled) {
      start();
    } else {
      stop();
    }
    return () => stop();
  }, [gestures.gesturesEnabled, gestures.shakeToEmergency, gestures.doubleTapToCall]);

  const start = () => {
    stop();

    if (gestures.shakeToEmergency) {
      Accelerometer.setUpdateInterval(100);
      accelSubRef.current = Accelerometer.addListener(({ x, y, z }) => {
        const a = Math.sqrt(x * x + y * y + z * z);
        if (a > 2.5) {
          triggerEmergency('shake');
        }
      });
    }

    if (gestures.doubleTapToCall) {
      let lastSpike = 0;
      Gyroscope.setUpdateInterval(60);
      gyroSubRef.current = Gyroscope.addListener(({ x, y, z }) => {
        const r = Math.sqrt(x * x + y * y + z * z);
        const now = Date.now();
        if (r > 3.0) {
          if (now - lastSpike < 500) {
            lastSpike = 0;
            triggerEmergency('rotation');
          } else {
            lastSpike = now;
          }
        }
      });
    }
  };

  const stop = () => {
    if (accelSubRef.current) {
      accelSubRef.current.remove();
      accelSubRef.current = null;
    }
    if (gyroSubRef.current) {
      gyroSubRef.current.remove();
      gyroSubRef.current = null;
    }
  };

  const triggerEmergency = async (source: 'shake' | 'rotation') => {
    const now = Date.now();
    if (now - lastTriggerRef.current < TRIGGER_DEBOUNCE_MS) return;
    lastTriggerRef.current = now;

    if (appState.current === 'active') {
      try {
        router.push('/emergency');
      } catch {}
      return;
    }

    try {
      if (Platform.OS !== 'web') {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Emergency gesture detected',
            body: 'Tap to open Emergency Alert screen',
            sound: true,
            data: { screen: 'emergency', source },
          },
          trigger: null,
        });
      }
    } catch (e) {
    }
  };

  return null;
}
