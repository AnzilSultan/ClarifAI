import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import {
  User,
  Settings,
  Bell,
  Globe,
  Shield,
  Heart,
  LogOut,
  ChevronRight,
  Phone,
  Users,
  Smartphone,
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { deleteAccountPermanently } from '@/services/accountService';

export default function ProfileScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const handleLogout = () => {
    Alert.alert(
      t('logout'),
      t('confirmLogout'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('logout'), 
          style: 'destructive',
          onPress: logout
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all associated data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccountPermanently();
              Alert.alert('Success', 'Your account has been deleted.');
            } catch (error: any) {
              if (error.message === 'REAUTH_REQUIRED') {
                Alert.alert(
                  'Re-authentication Required',
                  'Please sign in again to delete your account.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Sign In Again',
                      onPress: () => {
                        logout();
                      },
                    },
                  ]
                );
              } else {
                Alert.alert('Error', 'Failed to delete account. Please try again.');
              }
            }
          },
        },
      ]
    );
  };

  const handleLanguageChange = () => {
    const languages = [
      { code: 'en', name: 'English', flag: '🇺🇸' },
      { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
      { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
      { code: 'ml', name: 'മലയാളം', flag: '🇮🇳' },
      { code: 'es', name: 'Español', flag: '🇪🇸' },
      { code: 'fr', name: 'Français', flag: '🇫🇷' },
      { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
      { code: 'pt', name: 'Português', flag: '🇵🇹' },
      { code: 'it', name: 'Italiano', flag: '🇮🇹' },
      { code: 'ja', name: '日本語', flag: '🇯🇵' },
      { code: 'ko', name: '한국어', flag: '🇰🇷' },
      { code: 'zh', name: '中文', flag: '🇨🇳' },
    ];

    Alert.alert(
      t('selectLanguage'),
      'Choose your preferred language',
      [
        ...languages.map(lang => ({
          text: `${lang.flag} ${lang.name}${language === lang.code ? ' ✓' : ''}`,
          onPress: () => setLanguage(lang.code),
          style: language === lang.code ? 'destructive' : 'default'
        })),
        {
          text: 'Cancel',
          style: 'cancel'
        }
      ]
    );
  };

  const profileSections = [
    {
      title: t('account'),
      items: [
        {
          icon: User,
          title: t('personalInfo'),
          subtitle: t('editProfile'),
          onPress: () => router.push('/personal-info'),
        },
        {
          icon: Shield,
          title: t('emergencyContacts'),
          subtitle: t('manageContacts'),
          onPress: () => router.push('/emergency-contacts'),
        },
      ],
    },
    {
      title: t('preferences'),
      items: [
        {
          icon: Bell,
          title: t('notifications'),
          subtitle: t('manageNotifications'),
          onPress: () => router.push('/notifications'),
        },
        {
          icon: Smartphone,
          title: 'Gestures',
          subtitle: 'Configure gesture controls',
          onPress: () => router.push('/gestures'),
        },
      ],
    },
    {
      title: t('support'),
      items: [
        {
          icon: Phone,
          title: t('contactSupport'),
          subtitle: t('getHelp'),
          onPress: () => router.push('/contact-support'),
        },
        {
          icon: Heart,
          title: t('aboutApp'),
          subtitle: t('version') + ' 1.1.0',
          onPress: () => router.push('/about'),
        },
      ],
    },
    {
      title: 'Danger Zone',
      items: [
        {
          icon: Shield,
          title: 'Delete Account',
          subtitle: 'Permanently delete your account and all data',
          onPress: () => handleDeleteAccount(),
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <User size={48} color="white" />
          </View>
          <Text style={styles.userName}>{user?.displayName || user?.email?.split('@')[0] || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>

        {profileSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[
                    styles.settingItem,
                    itemIndex === section.items.length - 1 && styles.lastItem,
                  ]}
                  onPress={item.onPress}
                  disabled={!item.onPress}
                >
                  <View style={styles.settingIcon}>
                    <item.icon size={20} color="#6B7280" />
                  </View>
                  <View style={styles.settingContent}>
                    <Text style={styles.settingTitle}>{item.title}</Text>
                    <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                  </View>
                  {item.rightComponent || (
                    <ChevronRight size={20} color="#D1D5DB" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.emergencyButton}
            onPress={() => router.push('/emergency')}
          >
            <Shield size={24} color="white" />
            <Text style={styles.emergencyText}>{t('emergencyAlert')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color="#EF4444" />
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.appInfo}>
          <Text style={styles.appName}>ClarifAI</Text>
          <Text style={styles.appDescription}>{t('yourHealthAssistant')}</Text>
          <Text style={styles.appVersion}>{t('version')} 1.1.0</Text>
          {darkModeEnabled && (
            <Text style={styles.darkModeNote}>Dark mode coming soon!</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: 'white',
    marginBottom: 24,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#6B7280',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
    paddingHorizontal: 24,
  },
  sectionContent: {
    backgroundColor: 'white',
    marginHorizontal: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    marginHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  emergencyText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    marginHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 4,
  },
  appDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  appVersion: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  darkModeNote: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
    marginTop: 4,
  },
});