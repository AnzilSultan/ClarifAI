import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  DeviceEventEmitter,
  NativeModules,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Smartphone, Zap, Shield, Settings, Volume2, Power } from 'lucide-react-native';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';

export default function GesturesScreen() {
  const { user } = useAuth();
  const { gestures: gestureSettings, updateSetting } = useSettings();

  const [isListening, setIsListening] = useState(false);
  const [accelerometerSubscription, setAccelerometerSubscription] = useState<any>(null);
  const [gyroscopeSubscription, setGyroscopeSubscription] = useState<any>(null);
  const [lastShakeTime, setLastShakeTime] = useState(0);
  const [tapCount, setTapCount] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [lastVolumeTime, setLastVolumeTime] = useState(0);

  useEffect(() => {
    if (gestureSettings.gesturesEnabled) {
      startGestureDetection();
    } else {
      stopGestureDetection();
    }

    return () => {
      stopGestureDetection();
    };
  }, [gestureSettings.gesturesEnabled, gestureSettings.shakeToEmergency, gestureSettings.doubleTapToCall, gestureSettings.volumeButtonEmergency]);

  const startGestureDetection = () => {
    console.log('🎯 Starting gesture detection...');
    
    if (gestureSettings.shakeToEmergency) {
      startShakeDetection();
    }
    
    if (gestureSettings.doubleTapToCall) {
      startDoubleTapDetection();
    }
    
    if (gestureSettings.volumeButtonEmergency) {
      startVolumeButtonDetection();
    }
    
    setIsListening(true);
    console.log('✅ Gesture detection started');
  };

  const stopGestureDetection = () => {
    if (accelerometerSubscription) {
      accelerometerSubscription.remove();
      setAccelerometerSubscription(null);
    }
    
    if (gyroscopeSubscription) {
      gyroscopeSubscription.remove();
      setGyroscopeSubscription(null);
    }
    
    setIsListening(false);
    console.log('⏹️ Gesture detection stopped');
  };

  const startShakeDetection = () => {
    if (accelerometerSubscription) return;
    
    Accelerometer.setUpdateInterval(100);
    const sub = Accelerometer.addListener(accelerometerData => {
      const { x, y, z } = accelerometerData;
      const acceleration = Math.sqrt(x * x + y * y + z * z);
      
      if (acceleration > 2.5) {
        const now = Date.now();
        if (now - lastShakeTime > 1000) {
          console.log('🚨 Shake detected! Acceleration:', acceleration);
          setLastShakeTime(now);
          handleEmergencyGesture('shake');
        }
      }
    });
    
    setAccelerometerSubscription(sub);
  };

  const startDoubleTapDetection = () => {
    if (gyroscopeSubscription) return;
    
    Gyroscope.setUpdateInterval(50);
    const sub = Gyroscope.addListener(gyroscopeData => {
      const { x, y, z } = gyroscopeData;
      const rotation = Math.sqrt(x * x + y * y + z * z);
      
      if (rotation > 3) {
        const now = Date.now();
        if (now - lastTapTime < 500) {
          setTapCount(prev => prev + 1);
          if (tapCount >= 1) {
            console.log('👆 Double tap detected!');
            setTapCount(0);
            handleEmergencyGesture('doubleTap');
          }
        } else {
          setTapCount(1);
        }
        setLastTapTime(now);
      }
    });
    
    setGyroscopeSubscription(sub);
  };

  const startVolumeButtonDetection = () => {
    const volumeListener = DeviceEventEmitter.addListener('VolumeChanged', (data) => {
      const now = Date.now();
      if (now - lastVolumeTime > 500) {
        console.log('🔊 Volume button pressed:', data);
        setLastVolumeTime(now);
        handleEmergencyGesture('volumeButton');
      }
    });
    
    return () => volumeListener.remove();
  };

  const handleEmergencyGesture = (gestureType: string) => {
    console.log(`🚨 Emergency gesture triggered: ${gestureType}`);
    
    try {
      router.push('/emergency');
    } catch {}
    
    if (gestureType !== 'volumeButton') {
      stopGestureDetection();
      
      setTimeout(() => {
        if (gestureSettings.gesturesEnabled) {
          startGestureDetection();
        }
      }, 1000);
    }
  };

  const updateGestureSetting = async (key: keyof typeof gestureSettings) => {
    try {
      const newValue = !gestureSettings[key];
      await updateSetting('gestures', key, newValue);
      
      if (key === 'gesturesEnabled' && !newValue) {
        await updateSetting('gestures', 'shakeToEmergency', false);
        await updateSetting('gestures', 'doubleTapToCall', false);
        await updateSetting('gestures', 'longPressToAlert', false);
        await updateSetting('gestures', 'volumeButtonEmergency', false);
      }
      
      console.log(`⚙️ Gesture setting ${key} updated to:`, newValue);
    } catch (error) {
      console.error('Failed to update gesture setting:', error);
    }
  };

  const testShakeGesture = () => {
    Alert.alert(
      'Test Shake Gesture',
      'This will simulate a shake gesture and trigger the emergency alert.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Test Now', 
          onPress: () => {
            console.log('🧪 Testing shake gesture...');
            handleEmergencyGesture('shake');
          }
        }
      ]
    );
  };

  const gestureOptions = [
    {
      key: 'shakeToEmergency' as keyof typeof gestureSettings,
      title: 'Shake to Emergency',
      subtitle: 'Shake device vigorously to trigger emergency alert',
      icon: Shield,
      color: '#EF4444',
      working: true,
    },
    {
      key: 'doubleTapToCall' as keyof typeof gestureSettings,
      title: 'Rotation Emergency',
      subtitle: 'Quick device rotation to trigger emergency alert',
      icon: Smartphone,
      color: '#10B981',
      working: true,
    },
    {
      key: 'volumeButtonEmergency' as keyof typeof gestureSettings,
      title: 'Volume Button Alert',
      subtitle: 'Press volume buttons rapidly for emergency',
      icon: Volume2,
      color: '#2563EB',
      working: true,
    },
    {
      key: 'longPressToAlert' as keyof typeof gestureSettings,
      title: 'Long Press Alert',
      subtitle: 'Long press power button for silent emergency alert',
      icon: Power,
      color: '#F59E0B',
      working: false,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Gesture Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statusSection}>
          <View style={[styles.statusIndicator, { backgroundColor: isListening ? '#10B981' : '#6B7280' }]}>
            <Settings size={20} color="white" />
          </View>
          <Text style={styles.statusTitle}>
            Gesture Detection: {isListening ? 'Active' : 'Inactive'}
          </Text>
          <Text style={styles.statusSubtitle}>
            {isListening 
              ? 'Your device is listening for emergency gestures' 
              : 'Enable gestures below to start detection'
            }
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.mainToggle}>
            <View style={styles.toggleContent}>
              <Text style={styles.toggleTitle}>Enable Gestures</Text>
              <Text style={styles.toggleSubtitle}>
                Allow gesture-based emergency actions
              </Text>
            </View>
            <Switch
              value={gestureSettings.gesturesEnabled}
              onValueChange={() => updateGestureSetting('gesturesEnabled')}
              trackColor={{ false: '#D1D5DB', true: '#10B981' }}
              thumbColor={gestureSettings.gesturesEnabled ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Gestures</Text>
          <View style={styles.gestureList}>
            {gestureOptions.map((option, index) => (
              <View
                key={option.key}
                style={[
                  styles.gestureItem,
                  index === gestureOptions.length - 1 && styles.lastItem,
                  !gestureSettings.gesturesEnabled && styles.disabledItem,
                ]}
              >
                <View style={[styles.gestureIcon, { backgroundColor: `${option.color}20` }]}>
                  <option.icon size={20} color={option.color} />
                </View>
                <View style={styles.gestureContent}>
                  <View style={styles.gestureHeader}>
                    <Text style={[
                      styles.gestureTitle,
                      !gestureSettings.gesturesEnabled && styles.disabledText
                    ]}>
                      {option.title}
                    </Text>
                    {option.working && (
                      <View style={styles.workingBadge}>
                        <Text style={styles.workingBadgeText}>WORKING</Text>
                      </View>
                    )}
                    {!option.working && (
                      <View style={styles.comingSoonBadge}>
                        <Text style={styles.comingSoonBadgeText}>SOON</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[
                    styles.gestureSubtitle,
                    !gestureSettings.gesturesEnabled && styles.disabledText
                  ]}>
                    {option.subtitle}
                  </Text>
                </View>
                <Switch
                  value={gestureSettings[option.key]}
                  onValueChange={() => updateGestureSetting(option.key)}
                  disabled={!gestureSettings.gesturesEnabled || !option.working}
                  trackColor={{ false: '#D1D5DB', true: option.color }}
                  thumbColor={gestureSettings[option.key] ? '#FFFFFF' : '#F3F4F6'}
                />
              </View>
            ))}
          </View>
        </View>

        {gestureSettings.gesturesEnabled && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Test Gestures</Text>
            
            {gestureSettings.shakeToEmergency && (
              <TouchableOpacity style={styles.testButton} onPress={() => handleEmergencyGesture('shake')}>
                <Shield size={20} color="#2563EB" />
                <Text style={styles.testButtonText}>Test Shake Gesture</Text>
              </TouchableOpacity>
            )}
            
            {gestureSettings.doubleTapToCall && (
              <TouchableOpacity style={[styles.testButton, { marginTop: 12 }]} onPress={() => handleEmergencyGesture('doubleTap')}>
                <Smartphone size={20} color="#2563EB" />
                <Text style={styles.testButtonText}>Test Rotation Gesture</Text>
              </TouchableOpacity>
            )}
            
            {gestureSettings.volumeButtonEmergency && (
              <TouchableOpacity style={[styles.testButton, { marginTop: 12 }]} onPress={() => handleEmergencyGesture('volumeButton')}>
                <Volume2 size={20} color="#2563EB" />
                <Text style={styles.testButtonText}>Test Volume Button</Text>
              </TouchableOpacity>
            )}
          </View>
        )}


        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
  },
  statusSection: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: 'white',
    marginBottom: 24,
  },
  statusIndicator: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
    paddingHorizontal: 24,
  },
  mainToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    marginHorizontal: 24,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleContent: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  toggleSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  gestureList: {
    backgroundColor: 'white',
    marginHorizontal: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gestureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  disabledItem: {
    opacity: 0.5,
  },
  gestureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  gestureContent: {
    flex: 1,
  },
  gestureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  gestureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginRight: 8,
  },
  gestureSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  disabledText: {
    color: '#9CA3AF',
  },
  workingBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  workingBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
  },
  comingSoonBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  comingSoonBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    marginHorizontal: 24,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2563EB',
    gap: 8,
  },
  testButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563EB',
  },
  noteCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 24,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  noteContent: {
    flex: 1,
    marginLeft: 12,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  noteText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  bottomPadding: {
    height: 32,
  },
});
