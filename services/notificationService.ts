import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const setupNotifications = async () => {
  if (Platform.OS === 'web') {
    return; // Skip notifications on web
  }

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    console.warn('Notification permissions not granted');
    return;
  }

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
};

export const scheduleReminderNotification = async (
  id: string,
  title: string,
  body: string,
  trigger: Date
) => {
  if (Platform.OS === 'web') {
    return; // Skip notifications on web
  }

  try {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: {
        title,
        body,
        sound: true,
        data: { type: 'reminder', id },
      },
      trigger,
    });
  } catch (error) {
    console.error('Schedule notification error:', error);
  }
};

export const cancelNotification = async (id: string) => {
  if (Platform.OS === 'web') {
    return; // Skip notifications on web
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch (error) {
    console.error('Cancel notification error:', error);
  }
};

export const sendEmergencyNotification = async (
  contacts: Array<{ name: string; phone: string }>,
  location?: { latitude: number; longitude: number }
) => {
  try {
    // In a real app, this would send SMS or push notifications to emergency contacts
    console.log('Sending emergency notifications to:', contacts);
    console.log('Location:', location);
    
    // Mock emergency notification
    if (Platform.OS !== 'web') {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Emergency Alert Sent',
          body: 'Your emergency contacts have been notified.',
          sound: true,
        },
        trigger: null, // Send immediately
      });
    }
  } catch (error) {
    console.error('Emergency notification error:', error);
  }
};