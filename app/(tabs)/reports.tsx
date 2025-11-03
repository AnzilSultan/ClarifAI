import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Search, FileText, Calendar, MessageCircle, Volume2, Trash2 } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getReports, deleteReport } from '@/services/reportService';

export default function ReportsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: getReports,
  });

  const deleteReportMutation = useMutation({
    mutationFn: deleteReport,
    onMutate: async (reportId: string) => {
      console.log('🗑️ Optimistically removing report:', reportId);
      await queryClient.cancelQueries({ queryKey: ['reports'] });
      await queryClient.cancelQueries({ queryKey: ['recentReports'] });

      const prevReports = queryClient.getQueryData<any[]>(['reports']);
      const prevRecent = queryClient.getQueryData<any[]>(['recentReports']);

      if (prevReports) {
        queryClient.setQueryData(['reports'], prevReports.filter(r => r.id !== reportId));
      }
      if (prevRecent) {
        queryClient.setQueryData(['recentReports'], prevRecent.filter(r => r.id !== reportId));
      }

      return { prevReports, prevRecent };
    },
    onError: (error, reportId, context) => {
      console.error('❌ Delete mutation failed:', error);
      // Rollback UI to previous state
      if (context?.prevReports) queryClient.setQueryData(['reports'], context.prevReports);
      if (context?.prevRecent) queryClient.setQueryData(['recentReports'], context.prevRecent);
      Alert.alert(
        'Delete Failed',
        'Failed to delete the report. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    },
    onSettled: () => {
      // Ensure server state is synced
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['recentReports'] });
    },
  });

  const handleDeleteReport = (reportId: string, reportTitle: string) => {
    console.log('🗑️ Delete button clicked for report:', reportId, reportTitle);
    Alert.alert(
      'Delete Report',
      `Are you sure you want to delete "${reportTitle}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            console.log('🗑️ User confirmed delete, calling mutation...');
            deleteReportMutation.mutate(reportId);
          }
        }
      ]
    );
  };

  const filteredReports = reports.filter((report: any) =>
    report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    report.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (report.aiAnalysis?.summary && report.aiAnalysis.summary.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const renderReportItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.reportCard}
      onPress={() => {
        console.log(' Navigating to chat for report:', item.id);
        router.push(`/chat/${item.id}`);
      }}
    >
      <View style={styles.reportHeader}>
        <View style={styles.reportInfo}>
          <Text style={styles.reportTitle}>{item.title}</Text>
          <View style={styles.reportMeta}>
            <Calendar size={14} color="#6B7280" />
            <Text style={styles.reportDate}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
        <View style={styles.reportActions}>
          <TouchableOpacity style={styles.speakButton}>
            <Volume2 size={20} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => handleDeleteReport(item.id, item.title)}
          >
            <Trash2 size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
      
      <Text style={styles.reportPreview} numberOfLines={2}>
        {item.aiAnalysis?.summary ? 
          (item.aiAnalysis.summary.length > 120 ? 
            item.aiAnalysis.summary.substring(0, 120) + '...' : 
            item.aiAnalysis.summary
          ) : 
          (item.content.length > 120 ? 
            item.content.substring(0, 120) + '...' : 
            item.content
          )
        }
      </Text>
      
      <View style={styles.reportFooter}>
        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => router.push(`/chat/${item.id}`)}
        >
          <MessageCircle size={16} color="#2563EB" />
          <Text style={styles.chatButtonText}>{t('askAI')}</Text>
        </TouchableOpacity>
        
        <View style={styles.reportTags}>
          <View style={[styles.tag, { backgroundColor: '#EFF6FF' }]}>
            <Text style={[styles.tagText, { color: '#2563EB' }]}>
              {item.type === 'medical_document' ? 'Medical' : item.type || 'Document'}
            </Text>
          </View>
          {item.aiAnalysis?.summary && (
            <View style={[styles.tag, { backgroundColor: '#ECFDF5' }]}>
              <Text style={[styles.tagText, { color: '#10B981' }]}>AI Summary</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <FileText size={64} color="#D1D5DB" />
      <Text style={styles.emptyTitle}>{t('noReportsYet')}</Text>
      <Text style={styles.emptySubtitle}>{t('scanFirstDocument')}</Text>
      <TouchableOpacity
        style={styles.scanButton}
        onPress={() => router.push('/(tabs)/scanner')}
      >
        <Text style={styles.scanButtonText}>{t('startScanning')}</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>{t('loadingReports')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('medicalReports')}</Text>
        <Text style={styles.subtitle}>
          {t('reportsCount', { count: filteredReports.length })}
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchReports')}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Reports List */}
      <FlatList
        data={filteredReports}
        renderItem={renderReportItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  searchContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: 'white',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 12,
  },
  listContainer: {
    padding: 24,
  },
  reportCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reportImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#F3F4F6',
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
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  reportMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportDate: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  speakButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
  },
  reportPreview: {
    fontSize: 14,
    lineHeight: 20,
    color: '#374151',
    marginBottom: 16,
  },
  reportActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reportFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chatButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563EB',
    marginLeft: 4,
  },
  reportTags: {
    flexDirection: 'row',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  scanButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  scanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 16,
  },
});