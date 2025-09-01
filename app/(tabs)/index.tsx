import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Scan,
  FileText,
  Bell,
  AlertTriangle,
  Heart,
  Activity,
  Clock,
  Shield,
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReminders } from '@/contexts/ReminderContext';
import { useQuery } from '@tanstack/react-query';
import { getRecentReports } from '@/services/reportService';

export default function HomeScreen() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { reminders } = useReminders();
  const [showEmergencyWarning, setShowEmergencyWarning] = useState(false);
  
  const { data: recentReports = [] } = useQuery({
    queryKey: ['recentReports'],
    queryFn: getRecentReports,
  });

  useEffect(() => {
    // Check if emergency contacts are configured
    const checkEmergencyContacts = async () => {
      // This would check if user has emergency contacts configured
      // For now, we'll show the warning if no contacts are set
      const hasEmergencyContacts = false; // Replace with actual check
      if (!hasEmergencyContacts) {
        setShowEmergencyWarning(true);
        setTimeout(() => setShowEmergencyWarning(false), 5000);
      }
    };
    
    if (user) {
      checkEmergencyContacts();
    }
  }, [user]);

  const activeReminders = reminders.filter(r => r.isActive);
  const todayReminders = activeReminders.filter(r => {
    const today = new Date().toDateString();
    return r.nextDose && new Date(r.nextDose).toDateString() === today;
  });

  const handleEmergencyAlert = () => {
    Alert.alert(
      t('emergencyAlert'),
      t('confirmEmergencyAlert'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('confirm'), 
          style: 'destructive',
          onPress: () => router.push('/emergency')
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Emergency Warning */}
      {showEmergencyWarning && (
        <View style={styles.warningBanner}>
          <AlertTriangle size={20} color="#F59E0B" />
          <Text style={styles.warningText}>
            Emergency contacts not configured. Set them up in Profile.
          </Text>
          <TouchableOpacity onPress={() => setShowEmergencyWarning(false)}>
            <Text style={styles.warningClose}>×</Text>
          </TouchableOpacity>
        </View>
      )}
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={['#2563EB', '#3B82F6']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>{t('goodMorning')}</Text>
              <Text style={styles.userName}>{user?.displayName || t('user')}</Text>
            </View>
            <TouchableOpacity
              style={styles.emergencyButton}
              onPress={handleEmergencyAlert}
            >
              <Shield size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('quickActions')}</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: '#EF4444' }]}
              onPress={handleEmergencyAlert}
            >
              <AlertTriangle size={32} color="white" />
              <Text style={styles.actionText}>{t('emergency')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: '#2563EB' }]}
              onPress={() => router.push('/(tabs)/scanner')}
            >
              <Scan size={32} color="white" />
              <Text style={styles.actionText}>{t('scanDocument')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: '#10B981' }]}
              onPress={() => router.push('/(tabs)/reminders')}
            >
              <Bell size={32} color="white" />
              <Text style={styles.actionText}>{t('reminders')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: '#F59E0B' }]}
              onPress={() => router.push('/(tabs)/reports')}
            >
              <FileText size={32} color="white" />
              <Text style={styles.actionText}>{t('reports')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Today's Reminders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('todayReminders')}</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/reminders')}>
              <Text style={styles.seeAll}>{t('seeAll')}</Text>
            </TouchableOpacity>
          </View>
          
          {todayReminders.length > 0 ? (
            <View style={styles.remindersList}>
              {todayReminders.slice(0, 3).map((reminder) => (
                <View key={reminder.id} style={styles.reminderCard}>
                  <View style={styles.reminderIcon}>
                    <Clock size={20} color="#10B981" />
                  </View>
                  <View style={styles.reminderContent}>
                    <Text style={styles.reminderName}>{reminder.medicationName}</Text>
                    <Text style={styles.reminderTime}>
                      {reminder.nextDose ? new Date(reminder.nextDose).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : ''}
                    </Text>
                  </View>
                  <View style={[styles.reminderBadge, { backgroundColor: '#10B981' }]}>
                    <Text style={styles.reminderBadgeText}>{reminder.dosage}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Clock size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>{t('noRemindersToday')}</Text>
            </View>
          )}
        </View>

        {/* Recent Reports */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('recentReports')}</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/reports')}>
              <Text style={styles.seeAll}>{t('seeAll')}</Text>
            </TouchableOpacity>
          </View>
          
          {recentReports.length > 0 ? (
            <View style={styles.reportsList}>
              {recentReports.slice(0, 3).map((report) => (
                <TouchableOpacity
                  key={report.id}
                  style={styles.reportCard}
                  onPress={() => router.push(`/chat/${report.id}`)}
                >
                  <View style={styles.reportIcon}>
                    <FileText size={20} color="#2563EB" />
                  </View>
                  <View style={styles.reportContent}>
                    <Text style={styles.reportTitle}>{report.title}</Text>
                    <Text style={styles.reportDate}>
                      {new Date(report.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.reportStatus}>
                    <Activity size={16} color="#10B981" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <FileText size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>{t('noReportsYet')}</Text>
              <TouchableOpacity
                style={styles.scanButton}
                onPress={() => router.push('/(tabs)/scanner')}
              >
                <Text style={styles.scanButtonText}>{t('scanFirstDocument')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Health Stats */}
        <View style={[styles.section, { paddingBottom: 32 }]}>
          <Text style={styles.sectionTitle}>{t('healthOverview')}</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Heart size={24} color="#EF4444" />
              <Text style={styles.statNumber}>{recentReports.length}</Text>
              <Text style={styles.statLabel}>{t('totalReports')}</Text>
            </View>
            <View style={styles.statCard}>
              <Bell size={24} color="#10B981" />
              <Text style={styles.statNumber}>{activeReminders.length}</Text>
              <Text style={styles.statLabel}>{t('activeReminders')}</Text>
            </View>
          </View>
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
  header: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  emergencyButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  seeAll: {
    fontSize: 14,
    color: '#2563EB',
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 8,
  },
  actionCard: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    paddingHorizontal: 12,
  },
  actionText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  remindersList: {
    gap: 12,
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reminderContent: {
    flex: 1,
  },
  reminderName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  reminderTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  reminderBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  reminderBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  reportsList: {
    gap: 12,
  },
  reportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  reportIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reportContent: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  reportDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  reportStatus: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
    textAlign: 'center',
  },
  scanButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  scanButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#92400E',
    marginLeft: 8,
  },
  warningClose: {
    fontSize: 20,
    color: '#92400E',
    fontWeight: 'bold',
    paddingHorizontal: 8,
  },
});