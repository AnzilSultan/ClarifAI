import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Linking,
  ScrollView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlertTriangle,
  Phone,
  MessageSquare,
  MapPin,
  X,
  Users,
  Heart,
} from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import * as Location from 'expo-location';
import { useAuth } from '@/contexts/AuthContext';
import { getFirestore, collection, onSnapshot, query, orderBy } from 'firebase/firestore';

export default function EmergencyScreen() {
  const [countdown, setCountdown] = useState(10);
  const [isActive, setIsActive] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const { t } = useLanguage();
  const { user } = useAuth();
  const db = useMemo(() => getFirestore(), []);
  const [contacts, setContacts] = useState<{ name: string; phone: string; relation?: string }[]>(
    []
  );

  const triggerEmergencyAlert = useCallback(async () => {
    setIsActive(false);
    Alert.alert(t('emergencyAlertSent'), t('emergencyContactsNotified'), [
      {
        text: t('ok'),
        onPress: () => router.back(),
      },
    ]);
  }, [t]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isActive && countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (!isActive) {
      setCountdown(10);
    } else if (countdown === 0) {
      triggerEmergencyAlert();
    }
    return () => clearInterval(interval);
  }, [isActive, countdown, triggerEmergencyAlert]);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const current = await Location.getCurrentPositionAsync({});
        setLocation(current);
      }
    } catch (error) {
      console.error('Location error:', error);
    }
  };

  useEffect(() => {
    if (!user?.uid) return;
    const q = query(collection(db, 'users', user.uid, 'emergencyContacts'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({
        name: (d.get('name') as string) || '',
        phone: (d.get('phone') as string) || '',
        relation: (d.get('relationship') as string) || '',
      }));
      setContacts(list);
    });
    return unsub;
  }, [db, user?.uid]);

  const startEmergencyCountdown = () => {
    setIsActive(true);
    setCountdown(10);
  };

  const cancelEmergencyAlert = () => {
    setIsActive(false);
    setCountdown(10);
  };

  const callEmergencyServices = () => {
    Alert.alert(t('callEmergencyServices'), t('confirmCallEmergency'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('call'),
        style: 'destructive',
        onPress: () => Linking.openURL('tel:911'),
      },
    ]);
  };

  const composeLocationMessage = () => {
    const ts = new Date().toLocaleString();
    if (!location) {
      return `EMERGENCY! I need help right now. Please call me. Time: ${ts}`;
    }
    const lat = location.coords.latitude.toFixed(6);
    const lng = location.coords.longitude.toFixed(6);
    const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
    return `EMERGENCY! I need help right now.
Location: ${lat}, ${lng}
Map: ${mapsLink}
Time: ${ts}`;
  };

  const openSms = async (phone: string) => {
    try {
      const body = encodeURIComponent(composeLocationMessage());
      const separator = Platform.OS === 'ios' ? '&' : '?';
      const url = `sms:${phone}${separator}body=${body}`;
      await Linking.openURL(url);
    } catch (e) {
      Alert.alert(t('error'), 'Could not open SMS app');
    }
  };

  const handleTextLocation = () => {
    if (!contacts || contacts.length === 0) {
      Alert.alert(
        'No Emergency Contacts',
        'Please add at least one emergency contact first.',
        [
          { text: t('cancel'), style: 'cancel' },
          { text: 'Add Contact', onPress: () => router.push('/emergency-contacts') },
        ]
      );
      return;
    }

    if (contacts.length === 1) {
      openSms(contacts[0].phone);
      return;
    }

    const buttons: { text: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' }[] = contacts.slice(0, 3).map((c) => ({
      text: `${c.name} • ${c.phone}`,
      onPress: () => { void openSms(c.phone); },
    }));
    if (contacts.length > 3) {
      buttons.push({ text: 'More Contacts…', onPress: () => router.push('/emergency-contacts') });
    }
    buttons.push({ text: t('cancel'), style: 'cancel' });
    Alert.alert('Select Contact', 'Choose a contact to text your location', buttons);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#EF4444', '#DC2626', '#B91C1C']} style={styles.gradient}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
              <X size={24} color="white" />
            </TouchableOpacity>
            <View style={styles.alertIcon}>
              <AlertTriangle size={48} color="white" />
            </View>
            <Text style={styles.title}>{t('emergencyAlert')}</Text>
          </View>

          {isActive ? (
            <View style={styles.countdownContainer}>
              <View style={styles.countdownCircle}>
                <Text style={styles.countdownText}>{countdown}</Text>
              </View>
              <Text style={styles.countdownLabel}>{t('alertWillBeSentIn')}</Text>
              <TouchableOpacity style={styles.cancelButton} onPress={cancelEmergencyAlert}>
                <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.actionContainer}>
              <TouchableOpacity style={styles.emergencyButton} onPress={startEmergencyCountdown}>
                <AlertTriangle size={32} color="white" />
                <Text style={styles.emergencyButtonText}>{t('sendEmergencyAlert')}</Text>
              </TouchableOpacity>
              <Text style={styles.emergencyDescription}>{t('emergencyAlertDescription')}</Text>
            </View>
          )}

          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickActionButton} onPress={callEmergencyServices}>
              <Phone size={24} color="white" />
              <Text style={styles.quickActionText}>{t('call911')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickActionButton} onPress={handleTextLocation}>
              <MessageSquare size={24} color="white" />
              <Text style={styles.quickActionText}>{t('textLocation')}</Text>
            </TouchableOpacity>
          </View>

          {location && (
            <View style={styles.locationContainer}>
              <View style={styles.locationHeader}>
                <MapPin size={20} color="white" />
                <Text style={styles.locationTitle}>{t('currentLocation')}</Text>
              </View>
              <Text style={styles.locationText}>
                {t('coordinates')}: {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
              </Text>
            </View>
          )}

          <View style={styles.contactsContainer}>
            <View style={styles.contactsHeader}>
              <Users size={20} color="white" />
              <Text style={styles.contactsTitle}>{t('emergencyContacts')}</Text>
            </View>

            {contacts.length === 0 ? (
              <View>
                <Text style={styles.medicalText}>{t('noRemindersYet')}</Text>
                <TouchableOpacity
                  style={[styles.quickActionButton, { marginTop: 12 }]}
                  onPress={() => router.push('/emergency-contacts')}
                >
                  <Users size={20} color="white" />
                  <Text style={styles.quickActionText}>Set Emergency Contacts</Text>
                </TouchableOpacity>
              </View>
            ) : (
              contacts.map((c, idx) => (
                <TouchableOpacity
                  key={`${c.phone}-${idx}`}
                  style={styles.contactItem}
                  onPress={() => Linking.openURL(`tel:${c.phone}`)}
                >
                  <View style={styles.contactInfo}>
                    <Text style={styles.contactName}>{c.name}</Text>
                    {!!c.relation && <Text style={styles.contactRelation}>{c.relation}</Text>}
                  </View>
                  <Phone size={20} color="white" />
                </TouchableOpacity>
              ))
            )}
          </View>

          <View style={styles.medicalInfo}>
            <View style={styles.medicalHeader}>
              <Heart size={20} color="white" />
              <Text style={styles.medicalTitle}>{t('medicalInformation')}</Text>
            </View>
            <Text style={styles.medicalText}>
              {t('bloodType')}: O+{'\n'}
              {t('allergies')}: {t('none')}{'\n'}
              {t('medications')}: {t('seeReports')}
            </Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  content: { flexGrow: 1, padding: 24 },
  header: { alignItems: 'center', marginBottom: 32 },
  closeButton: { position: 'absolute', top: 0, right: 0, padding: 8 },
  alertIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center' },
  countdownContainer: { alignItems: 'center', marginBottom: 32 },
  countdownCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  countdownText: { fontSize: 48, fontWeight: 'bold', color: 'white' },
  countdownLabel: { fontSize: 18, color: 'white', textAlign: 'center', marginBottom: 24 },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  cancelButtonText: { color: 'white', fontSize: 18, fontWeight: '600' },
  actionContainer: { alignItems: 'center', marginBottom: 32 },
  emergencyButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 32,
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    minWidth: 200,
  },
  emergencyButtonText: { color: 'white', fontSize: 18, fontWeight: '600', marginTop: 8, textAlign: 'center' },
  emergencyDescription: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 16, textAlign: 'center', lineHeight: 22 },
  quickActions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24, gap: 12 },
  quickActionButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  quickActionText: { color: 'white', fontSize: 14, fontWeight: '600', marginTop: 4 },
  locationContainer: { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 12, padding: 16, marginBottom: 16 },
  locationHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  locationTitle: { color: 'white', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  locationText: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 14 },
  contactsContainer: { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 12, padding: 16, marginBottom: 16 },
  contactsHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  contactsTitle: { color: 'white', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  contactItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  contactInfo: { flex: 1 },
  contactName: { color: 'white', fontSize: 16, fontWeight: '600' },
  contactRelation: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 14 },
  medicalInfo: { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 12, padding: 16 },
  medicalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  medicalTitle: { color: 'white', fontSize: 16, fontWeight: '600', marginLeft: 8 },
  medicalText: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 14, lineHeight: 20 },
});