import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image, FileText, Mic, Volume2 } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { processDocument } from '@/services/ocrService';

// Simple heuristics to validate extracted text and medical relevance
const MIN_TEXT_LENGTH = 40;
const MEDICAL_KEYWORDS = [
  'report','laboratory','lab','result','results','test','tests','diagnosis','diagnoses',
  'prescription','rx','medication','medicine','dose','dosage','tablet','capsule','mg','ml',
  'patient','doctor','dr.','hospital','clinic','department','pathology','radiology','x-ray',
  'mri','ct','ultrasound','scan','glucose','cholesterol','hdl','ldl','triglycerides','hemoglobin',
  'blood','pressure','mmhg','bpm','bmi','temperature','fever','antigen','antibody','ns1','hiv','hbsag'
];

function scoreMedicalRelevance(text: string): number {
  const lower = text.toLowerCase();
  let score = 0;
  for (const kw of MEDICAL_KEYWORDS) {
    if (lower.includes(kw)) score++;
  }
  // Units and typical patterns
  const unitPatterns = /(mg\/dl|mmol\/l|mmhg|g\/dl|iu\/l|mcg|µg|bpm|cm|mm)/i;
  if (unitPatterns.test(text)) score += 2;
  // Presence of many digits often appears in reports
  const digitCount = (text.match(/\d/g) || []).length;
  if (digitCount > 20) score += 1;
  return score;
}

function hasEnoughText(text: string): boolean {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length >= MIN_TEXT_LENGTH;
}

function isLikelyMedical(text: string): boolean {
  return scoreMedicalRelevance(text) >= 3; // heuristic threshold
}

function confirmProceed(title: string, message: string): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Continue', style: 'default', onPress: () => resolve(true) },
    ]);
  });
}

const generateAISummary = async (text: string): Promise<string> => {
  try {
    const response = await fetch('https://toolkit.rork.com/text/llm/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'You are a medical AI assistant. Summarize the following medical document in simple, easy-to-understand language. Focus on key medical information, medications, diagnoses, and recommendations. Keep it concise but comprehensive.'
          },
          {
            role: 'user',
            content: `Please summarize this medical document: ${text}`
          }
        ]
      })
    });
    
    const data = await response.json();
    return data.completion || 'Summary not available';
  } catch (error) {
    console.error('AI summary error:', error);
    return 'Summary not available';
  }
};

const generateTitle = async (text: string): Promise<string> => {
  try {
    const response = await fetch('https://toolkit.rork.com/text/llm/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'Generate a short, descriptive title (max 6 words) for this medical document. Focus on the main purpose or type of document (e.g., "Blood Test Results", "Prescription Summary", "X-Ray Report", etc.).'
          },
          {
            role: 'user',
            content: `Generate a title for this medical document: ${text.substring(0, 500)}`
          }
        ]
      })
    });
    
    const data = await response.json();
    return data.completion || 'Medical Document';
  } catch (error) {
    console.error('Title generation error:', error);
    return 'Medical Document';
  }
};
import { saveReport } from '@/services/reportService';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function ScannerScreen() {
  const [processing, setProcessing] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const saveReportMutation = useMutation({
    mutationFn: saveReport,
    onSuccess: (report) => {
      console.log('✅ Report saved successfully, navigating to chat:', report.id);
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['recentReports'] });
      router.push(`/chat/${report.id}`);
    },
    onError: (error) => {
      console.error('❌ Failed to save report:', error);
      Alert.alert(
        'Save Failed',
        'Failed to save the document. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    },
  });

  const handleImagePicker = async (source: 'camera' | 'library') => {
    try {
      let result;
      
      if (source === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(t('error'), t('cameraPermissionRequired'));
          return;
        }
        
        result = await ImagePicker.launchCameraAsync({
          // New API with fallback to avoid deprecation warning
          mediaTypes: (ImagePicker as any).MediaType?.Images ?? ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.9,
        });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          // New API with fallback to avoid deprecation warning
          mediaTypes: (ImagePicker as any).MediaType?.Images ?? ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.9,
        });
      }

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setCurrentImage(imageUri);
        await processImage(imageUri);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert(t('error'), t('imagePickerFailed'));
    }
  };

  const processImage = async (imageUri: string) => {
    setProcessing(true);
    try {
      const text = await processDocument(imageUri);
      setExtractedText(text);
      
      if (text.trim()) {
        // Validate extracted text sufficiency
        if (!hasEnoughText(text)) {
          setProcessing(false);
          const tryAgain = await confirmProceed(
            'Low Text Detected',
            'We detected very little text in this image. This may not be a readable document. Do you want to continue anyway?'
          );
          if (!tryAgain) return;
          setProcessing(true);
        }

        // Validate medical relevance
        if (!isLikelyMedical(text)) {
          setProcessing(false);
          const proceed = await confirmProceed(
            'Not a Medical Document',
            'This image does not appear to be a medical document. Do you want to continue saving it anyway?'
          );
          if (!proceed) return;
          setProcessing(true);
        }

        // Generate AI summary automatically
        const summary = await generateAISummary(text);
        
        // Auto-generate title from content
        const title = await generateTitle(text);
        
        console.log('💾 Attempting to save report...');
        const report = await saveReportMutation.mutateAsync({
          title: title || t('scannedDocument'),
          content: text,
          imageUri,
          type: 'medical_document',
          aiAnalysis: {
            summary: summary,
            keyTerms: [],
            recommendations: []
          }
        });
        console.log('✅ Report saved, should navigate to chat:', report.id);
      } else {
        Alert.alert(
          'No Text Detected', 
          'No text was detected in the image. Please try again with a clearer image or better lighting.',
          [{ text: 'OK', style: 'default' }]
        );
      }
    } catch (error) {
      console.error('OCR processing error:', error);
      Alert.alert(t('error'), t('ocrProcessingFailed'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('documentScanner')}</Text>
        <Text style={styles.subtitle}>{t('scanMedicalDocuments')}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Scan Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('scanOptions')}</Text>
          <View style={styles.scanOptions}>
            <TouchableOpacity
              style={[styles.scanButton, { backgroundColor: '#2563EB' }]}
              onPress={() => handleImagePicker('camera')}
              disabled={processing}
            >
              <Camera size={32} color="white" />
              <Text style={styles.scanButtonText}>{t('takePhoto')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.scanButton, { backgroundColor: '#10B981' }]}
              onPress={() => handleImagePicker('library')}
              disabled={processing}
            >
              <Image size={32} color="white" />
              <Text style={styles.scanButtonText}>{t('chooseFromGallery')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Processing Status */}
        {processing && (
          <View style={styles.processingContainer}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.processingText}>{t('processingDocument')}</Text>
            <Text style={styles.processingSubtext}>{t('extractingText')}</Text>
          </View>
        )}

        {/* Processing Success */}
        {extractedText && !processing && (
          <View style={styles.section}>
            <View style={styles.successContainer}>
              <View style={styles.successIcon}>
                <FileText size={32} color="#10B981" />
              </View>
              <Text style={styles.successTitle}>Document Processed Successfully!</Text>
              <Text style={styles.successSubtitle}>
                AI summary has been generated. You can now chat with the AI about your document.
              </Text>
              <TouchableOpacity
                style={styles.chatButton}
                onPress={() => {
                  // Navigate to the most recent report
                  router.push('/(tabs)/reports');
                }}
              >
                <Text style={styles.chatButtonText}>View AI Summary & Chat</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('scanningTips')}</Text>
          <View style={styles.tipsList}>
            <View style={styles.tipItem}>
              <View style={styles.tipBullet} />
              <Text style={styles.tipText}>{t('tip1')}</Text>
            </View>
            <View style={styles.tipItem}>
              <View style={styles.tipBullet} />
              <Text style={styles.tipText}>{t('tip2')}</Text>
            </View>
            <View style={styles.tipItem}>
              <View style={styles.tipBullet} />
              <Text style={styles.tipText}>{t('tip3')}</Text>
            </View>
            <View style={styles.tipItem}>
              <View style={styles.tipBullet} />
              <Text style={styles.tipText}>{t('tip4')}</Text>
            </View>
          </View>
        </View>

        {/* Recent Scans */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('recentScans')}</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/reports')}>
              <Text style={styles.seeAll}>{t('viewAll')}</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.recentScanCard}
            onPress={() => router.push('/(tabs)/reports')}
          >
            <FileText size={24} color="#6B7280" />
            <Text style={styles.recentScanText}>{t('viewPreviousScans')}</Text>
          </TouchableOpacity>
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
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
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
  content: {
    flex: 1,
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
  scanOptions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  scanButton: {
    flex: 1,
    aspectRatio: 1.2,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  scanButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  processingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  processingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
  },
  processingSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  textPreview: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  extractedTextContent: {
    fontSize: 14,
    lineHeight: 20,
    color: '#374151',
  },
  speakButton: {
    padding: 8,
  },
  chatButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 16,
  },
  chatButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  successContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    marginTop: 16,
    marginHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  tipsList: {
    marginTop: 16,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  tipBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB',
    marginTop: 6,
    marginRight: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: '#374151',
  },
  recentScanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  recentScanText: {
    fontSize: 16,
    color: '#6B7280',
    marginLeft: 12,
  },
});