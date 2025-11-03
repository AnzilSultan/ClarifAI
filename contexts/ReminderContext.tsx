import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useSettings } from './SettingsContext';

interface Reminder {
  id: string;
  type: 'medication' | 'appointment';
  medicationName?: string;
  dosage?: string;
  frequency?: string;
  time?: string;
  title?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  notes?: string;
  isActive: boolean;
  nextDose?: string;
  createdAt: string;
}

interface ReminderContextType {
  reminders: Reminder[];
  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt'>) => void;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  scheduleNotification: (reminder: Reminder) => Promise<void>;
}

export const [ReminderProvider, useReminders] = createContextHook<ReminderContextType>(() => {
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    loadReminders();
    setupNotifications();
  }, []);

  const setupNotifications = async () => {
    if (Platform.OS === 'web') {
      return;
    }

    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Notification permissions not granted');
    }

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  };

  const loadReminders = async () => {
    try {
      const savedReminders = await AsyncStorage.getItem('reminders');
      if (savedReminders) {
        setReminders(JSON.parse(savedReminders));
      }
    } catch (error) {
      console.error('Reminders load error:', error);
    }
  };

  const saveReminders = async (newReminders: Reminder[]) => {
    try {
      await AsyncStorage.setItem('reminders', JSON.stringify(newReminders));
      setReminders(newReminders);
    } catch (error) {
      console.error('Reminders save error:', error);
    }
  };

  const scheduleNotification = useCallback(async (reminder: Reminder) => {
    if (Platform.OS === 'web') {
      return;
    }
    
    const { notifications } = useSettings();
    const canSchedule = notifications.pushNotifications && 
      (reminder.type === 'medication' ? notifications.medicationReminders : notifications.appointmentReminders);
    
    if (!canSchedule) {
      console.log('⚠️ Notifications disabled in Settings, skipping schedule');
      return;
    }
    
    try {
      await Notifications.cancelScheduledNotificationAsync(reminder.id);
      if (!reminder.nextDose && !reminder.appointmentDate) return;

      let triggerDate: Date;
      if (reminder.type === 'appointment' && reminder.appointmentDate && reminder.appointmentTime) {
        triggerDate = new Date(`${reminder.appointmentDate}T${reminder.appointmentTime}`);
      } else if (reminder.nextDose) {
        triggerDate = new Date(reminder.nextDose);
      } else {
        return;
      }
      
      const now = new Date();
      if (triggerDate.getTime() <= now.getTime()) {
        triggerDate.setSeconds(now.getSeconds() + 5);
      }

      const content = reminder.type === 'medication' 
        ? {
            title: 'Medication Reminder',
            body: `Time to take ${reminder.medicationName} (${reminder.dosage})`,
          }
        : {
            title: 'Appointment Reminder',
            body: `Upcoming appointment: ${reminder.title}`,
          };

      await Notifications.scheduleNotificationAsync({
        identifier: reminder.id,
        content: {
          ...content,
          sound: true,
        },
        trigger: triggerDate,
      });
    } catch (error) {
      console.error('Notification scheduling error:', error);
    }
  }, []);

  const cancelNotification = useCallback(async (id: string) => {
    if (Platform.OS === 'web') {
      return;
    }
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch (error) {
      console.error('Notification cancellation error:', error);
    }
  }, []);

  const addReminder = useCallback((reminderData: Omit<Reminder, 'id' | 'createdAt'>) => {
    const newReminder: Reminder = {
      ...reminderData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const updatedReminders = [...reminders, newReminder];
    saveReminders(updatedReminders);
    
    if (newReminder.isActive) {
      scheduleNotification(newReminder);
    }
  }, [reminders, scheduleNotification]);

  const updateReminder = useCallback((id: string, updates: Partial<Reminder>) => {
    const updatedReminders = reminders.map(reminder =>
      reminder.id === id ? { ...reminder, ...updates } : reminder
    );
    saveReminders(updatedReminders);

    const updatedReminder = updatedReminders.find(r => r.id === id);
    if (updatedReminder?.isActive) {
      scheduleNotification(updatedReminder);
    } else {
      cancelNotification(id);
    }
  }, [reminders, scheduleNotification, cancelNotification]);

  const deleteReminder = useCallback((id: string) => {
    const updatedReminders = reminders.filter(reminder => reminder.id !== id);
    saveReminders(updatedReminders);
    cancelNotification(id);
  }, [reminders, cancelNotification]);

  return useMemo(() => ({
    reminders,
    addReminder,
    updateReminder,
    deleteReminder,
    scheduleNotification,
  }), [reminders, addReminder, updateReminder, deleteReminder, scheduleNotification]);
});