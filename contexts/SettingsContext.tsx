import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { useAuth } from './AuthContext';

interface SettingsContextType {
  darkMode: boolean;
  notifications: {
    medicationReminders: boolean;
    appointmentReminders: boolean;
    healthTips: boolean;
    emergencyAlerts: boolean;
    systemUpdates: boolean;
    marketingEmails: boolean;
    pushNotifications: boolean;
    emailNotifications: boolean;
    smsNotifications: boolean;
  };
  gestures: {
    shakeToEmergency: boolean;
    doubleTapToCall: boolean;
    longPressToAlert: boolean;
    volumeButtonEmergency: boolean;
    gesturesEnabled: boolean;
  };
  updateSetting: (category: string, key: string, value: any) => Promise<void>;
  loadSettings: () => Promise<void>;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const defaultSettings = {
  darkMode: false,
  notifications: {
    medicationReminders: true,
    appointmentReminders: true,
    healthTips: true,
    emergencyAlerts: true,
    systemUpdates: false,
    marketingEmails: false,
    pushNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
  },
  gestures: {
    shakeToEmergency: false,
    doubleTapToCall: false,
    longPressToAlert: false,
    volumeButtonEmergency: false,
    gesturesEnabled: false,
  },
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(defaultSettings.darkMode);
  const [notifications, setNotifications] = useState(defaultSettings.notifications);
  const [gestures, setGestures] = useState(defaultSettings.gestures);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.uid) {
      loadSettings();
      setupRealtimeSync();
    } else {
      setDarkMode(defaultSettings.darkMode);
      setNotifications(defaultSettings.notifications);
      setGestures(defaultSettings.gestures);
    }
  }, [user?.uid]);

  const setupRealtimeSync = () => {
    if (!user?.uid) return;

    const db = getFirestore();
    const settingsRef = doc(db, 'users', user.uid, 'settings', 'app');

    const unsubscribe = onSnapshot(settingsRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        console.log('📱 Settings updated from Firebase:', data);
        
        if (data.darkMode !== undefined) setDarkMode(data.darkMode);
        if (data.notifications) setNotifications(prev => ({ ...prev, ...data.notifications }));
        if (data.gestures) setGestures(prev => ({ ...prev, ...data.gestures }));
      }
    }, (error) => {
      console.warn('Settings sync error:', error);
    });

    return unsubscribe;
  };

  const loadSettings = async () => {
    if (!user?.uid) return;
    
    setLoading(true);
    try {
      const db = getFirestore();
      const settingsDoc = await getDoc(doc(db, 'users', user.uid, 'settings', 'app'));
      
      if (settingsDoc.exists()) {
        const data = settingsDoc.data();
        console.log('📱 Loaded settings from Firebase:', data);
        
        if (data.darkMode !== undefined) setDarkMode(data.darkMode);
        if (data.notifications) setNotifications(prev => ({ ...prev, ...data.notifications }));
        if (data.gestures) setGestures(prev => ({ ...prev, ...data.gestures }));
      } else {
        await saveSettingsToFirebase({
          darkMode: defaultSettings.darkMode,
          notifications: defaultSettings.notifications,
          gestures: defaultSettings.gestures,
        });
      }
    } catch (error) {
      console.warn('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettingsToFirebase = async (settings: any) => {
    if (!user?.uid) return;
    
    try {
      const db = getFirestore();
      await setDoc(doc(db, 'users', user.uid, 'settings', 'app'), settings, { merge: true });
      console.log('💾 Saved settings to Firebase:', settings);
    } catch (error) {
      console.warn('Failed to save settings:', error);
      throw error;
    }
  };

  const updateSetting = async (category: string, key: string, value: any) => {
    try {
      const newSettings = { [category]: { [key]: value } };
      
      if (category === 'darkMode') {
        setDarkMode(value);
        newSettings.darkMode = value;
      } else if (category === 'notifications') {
        setNotifications(prev => ({ ...prev, [key]: value }));
        newSettings.notifications = { [key]: value };
      } else if (category === 'gestures') {
        setGestures(prev => ({ ...prev, [key]: value }));
        newSettings.gestures = { [key]: value };
      }
      
      await saveSettingsToFirebase(newSettings);
      
      console.log(`⚙️ Updated ${category}.${key} to:`, value);
    } catch (error) {
      console.error('Failed to update setting:', error);
      throw error;
    }
  };

  const contextValue = {
    darkMode,
    notifications,
    gestures,
    updateSetting,
    loadSettings,
    loading,
  };

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
