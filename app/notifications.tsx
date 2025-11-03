import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Bell, Clock, Heart, AlertTriangle, MessageSquare, Pill } from 'lucide-react-native';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState({
    medicationReminders: true,
    appointmentReminders: true,
    healthTips: true,
    emergencyAlerts: true,
    systemUpdates: false,
    marketingEmails: false,
    pushNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
  });

  const updateNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const notificationSections = [
    {
      title: 'Health & Medical',
      items: [
        {
          key: 'medicationReminders' as keyof typeof notifications,
          icon: Pill,
          title: 'Medication Reminders',
          subtitle: 'Get notified when it\'s time to take your medication',
        },
        {
          key: 'appointmentReminders' as keyof typeof notifications,
          icon: Clock,
          title: 'Appointment Reminders',
          subtitle: 'Reminders for upcoming medical appointments',
        },
        {
          key: 'healthTips' as keyof typeof notifications,
          icon: Heart,
          title: 'Health Tips',
          subtitle: 'Daily health tips and wellness advice',
        },
        {
          key: 'emergencyAlerts' as keyof typeof notifications,
          icon: AlertTriangle,
          title: 'Emergency Alerts',
          subtitle: 'Critical health alerts and emergency notifications',
        },
      ],
    },
    {
      title: 'App & System',
      items: [
        {
          key: 'systemUpdates' as keyof typeof notifications,
          icon: Bell,
          title: 'System Updates',
          subtitle: 'App updates and new feature announcements',
        },
        {
          key: 'marketingEmails' as keyof typeof notifications,
          icon: MessageSquare,
          title: 'Marketing Communications',
          subtitle: 'Promotional offers and health product recommendations',
        },
      ],
    },
    {
      title: 'Delivery Methods',
      items: [
        {
          key: 'pushNotifications' as keyof typeof notifications,
          icon: Bell,
          title: 'Push Notifications',
          subtitle: 'Receive notifications on your device',
        },
        {
          key: 'emailNotifications' as keyof typeof notifications,
          icon: MessageSquare,
          title: 'Email Notifications',
          subtitle: 'Receive notifications via email',
        },
        {
          key: 'smsNotifications' as keyof typeof notifications,
          icon: MessageSquare,
          title: 'SMS Notifications',
          subtitle: 'Receive notifications via text message',
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.description}>
          Customize your notification preferences to stay informed about your health and app updates.
        </Text>

        {notificationSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => (
                <View
                  key={itemIndex}
                  style={[
                    styles.notificationItem,
                    itemIndex === section.items.length - 1 && styles.lastItem,
                  ]}
                >
                  <View style={styles.notificationIcon}>
                    <item.icon size={20} color="#6B7280" />
                  </View>
                  <View style={styles.notificationContent}>
                    <Text style={styles.notificationTitle}>{item.title}</Text>
                    <Text style={styles.notificationSubtitle}>{item.subtitle}</Text>
                  </View>
                  <Switch
                    value={notifications[item.key]}
                    onValueChange={() => updateNotification(item.key)}
                    trackColor={{ false: '#D1D5DB', true: '#10B981' }}
                    thumbColor={notifications[item.key] ? '#FFFFFF' : '#F3F4F6'}
                  />
                </View>
              ))}
            </View>
          </View>
        ))}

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
  description: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
    paddingHorizontal: 24,
    paddingVertical: 20,
    textAlign: 'center',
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
  notificationItem: {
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
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  notificationSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  bottomPadding: {
    height: 32,
  },
});
