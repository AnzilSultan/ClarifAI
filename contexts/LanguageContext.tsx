import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string, params?: any) => string;
}

const translations = {
  en: {
    // Auth
    signIn: 'Sign In',
    signUp: 'Sign Up',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    fullName: 'Full Name',
    phoneNumber: 'Phone Number',
    createAccount: 'Create Account',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    signInWithOTP: 'Sign in with OTP',
    signInWithPassword: 'Sign in with Password',
    enterPhoneNumber: 'Enter Phone Number',
    enterOTP: 'Enter OTP',
    sendOTP: 'Send OTP',
    verifyOTP: 'Verify OTP',
    resendOTP: 'Resend OTP',
    haveAccount: 'Have an account?',
    
    // Common
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    ok: 'OK',
    loading: 'Loading...',
    
    // App
    yourHealthAssistant: 'Your Health Assistant',
    joinClarifAI: 'Join ClarifAI Today',
    
    // Home
    goodMorning: 'Good Morning',
    user: 'User',
    quickActions: 'Quick Actions',
    emergency: 'Emergency',
    scanDocument: 'Scan Document',
    reminders: 'Reminders',
    reports: 'Reports',
    todayReminders: "Today's Reminders",
    recentReports: 'Recent Reports',
    seeAll: 'See All',
    noRemindersToday: 'No reminders for today',
    noReportsYet: 'No reports yet',
    scanFirstDocument: 'Scan your first document',
    startScanning: 'Start Scanning',
    healthOverview: 'Health Overview',
    totalReports: 'Total Reports',
    activeReminders: 'Active Reminders',
    
    // Scanner
    documentScanner: 'Document Scanner',
    scanMedicalDocuments: 'Scan medical documents and get AI explanations',
    scanOptions: 'Scan Options',
    takePhoto: 'Take Photo',
    chooseFromGallery: 'Choose from Gallery',
    processingDocument: 'Processing Document...',
    extractingText: 'Extracting text and analyzing content',
    extractedText: 'Extracted Text',
    askAIAboutDocument: 'Ask AI about this document',
    scanningTips: 'Scanning Tips',
    tip1: 'Ensure good lighting and clear text',
    tip2: 'Hold the camera steady',
    tip3: 'Capture the entire document',
    tip4: 'Avoid shadows and glare',
    recentScans: 'Recent Scans',
    viewAll: 'View All',
    viewPreviousScans: 'View previous scans',
    
    // Reports
    medicalReports: 'Medical Reports',
    reportsCount: '{count} reports found',
    searchReports: 'Search reports...',
    askAI: 'Ask AI',
    loadingReports: 'Loading reports...',
    
    // Reminders
    medicationReminders: 'Medication Reminders',
    noRemindersYet: 'No reminders yet',
    addFirstReminder: 'Add your first medication reminder',
    addReminder: 'Add Reminder',
    editReminder: 'Edit Reminder',
    deleteReminder: 'Delete Reminder',
    confirmDeleteReminder: 'Are you sure you want to delete this reminder?',
    medicationName: 'Medication Name',
    dosage: 'Dosage',
    time: 'Time',
    notes: 'Notes',
    enterMedicationName: 'Enter medication name',
    enterDosage: 'e.g., 1 tablet, 5ml',
    additionalNotes: 'Additional notes (optional)',
    nextDose: 'Next dose',
    daily: 'Daily',
    
    // Chat
    aiGreeting: 'Hello! I can help you understand your medical report "{title}". What would you like to know?',
    askAboutReport: 'Ask about this report...',
    suggestedQuestions: 'Suggested Questions',
    explainTerms: 'Explain medical terms in simple language',
    whatDoesThisMean: 'What does this diagnosis mean?',
    nextSteps: 'What are the recommended next steps?',
    sideEffects: 'What are potential side effects?',
    aiTyping: 'AI is typing...',
    loadingReport: 'Loading report...',
    
    // Emergency
    emergencyAlert: 'Emergency Alert',
    confirmEmergencyAlert: 'This will notify your emergency contacts and share your location. Continue?',
    sendEmergencyAlert: 'Send Emergency Alert',
    emergencyAlertDescription: 'This will immediately notify your emergency contacts with your current location and medical information.',
    alertWillBeSentIn: 'Alert will be sent in',
    emergencyAlertSent: 'Emergency Alert Sent',
    emergencyContactsNotified: 'Your emergency contacts have been notified with your location and medical information.',
    callEmergencyServices: 'Call Emergency Services',
    confirmCallEmergency: 'This will call emergency services (911). Continue?',
    call911: 'Call 911',
    textLocation: 'Text Location',
    currentLocation: 'Current Location',
    coordinates: 'Coordinates',
    emergencyContacts: 'Emergency Contacts',
    medicalInformation: 'Medical Information',
    bloodType: 'Blood Type',
    allergies: 'Allergies',
    medications: 'Medications',
    none: 'None',
    seeReports: 'See Reports',
    call: 'Call',
    
    // Profile
    account: 'Account',
    personalInfo: 'Personal Information',
    editProfile: 'Edit your profile details',
    manageContacts: 'Manage emergency contacts',
    preferences: 'Preferences',
    notifications: 'Notifications',
    manageNotifications: 'Manage notification settings',
    language: 'Language',
    currentLanguage: 'Select your preferred language',
    selectLanguage: 'Select Language',
    support: 'Support',
    contactSupport: 'Contact Support',
    getHelp: 'Get help and support',
    aboutApp: 'About ClarifAI',
    version: 'Version',
    logout: 'Logout',
    confirmLogout: 'Are you sure you want to logout?',
    
    // Errors
    fillAllFields: 'Please fill in all fields',
    fillRequiredFields: 'Please fill in all required fields',
    passwordsDoNotMatch: 'Passwords do not match',
    passwordTooShort: 'Password must be at least 6 characters',
    loginFailed: 'Login failed. Please try again.',
    signupFailed: 'Signup failed. Please try again.',
    enterValidPhone: 'Please enter a valid phone number',
    otpSendFailed: 'Failed to send OTP. Please try again.',
    enterCompleteOTP: 'Please enter the complete 6-digit OTP',
    otpVerificationFailed: 'OTP verification failed. Please try again.',
    cameraPermissionRequired: 'Camera permission is required to take photos',
    imagePickerFailed: 'Failed to pick image. Please try again.',
    noTextFound: 'No text found in the image. Please try with a clearer image.',
    ocrProcessingFailed: 'Failed to process document. Please try again.',
    
    // Loading states
    signingIn: 'Signing In...',
    creatingAccount: 'Creating Account...',
    sendingOTP: 'Sending OTP...',
    verifying: 'Verifying...',
  },
  
  // Add other languages (ta, hi, ml) with similar structure
  ta: {
    signIn: 'உள்நுழைய',
    signUp: 'பதிவு செய்ய',
    email: 'மின்னஞ்சல்',
    password: 'கடவுச்சொல்',
    // ... add more Tamil translations
  },
  
  hi: {
    signIn: 'साइन इन करें',
    signUp: 'साइन अप करें',
    email: 'ईमेल',
    password: 'पासवर्ड',
    // ... add more Hindi translations
  },
  
  ml: {
    signIn: 'സൈൻ ഇൻ',
    signUp: 'സൈൻ അപ്പ്',
    email: 'ഇമെയിൽ',
    password: 'പാസ്‌വേഡ്',
    // ... add more Malayalam translations
  },
};

export const [LanguageProvider, useLanguage] = createContextHook<LanguageContextType>(() => {
  const [language, setLanguageState] = useState('en');

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('language');
      if (savedLanguage) {
        setLanguageState(savedLanguage);
      }
    } catch (error) {
      console.error('Language load error:', error);
    }
  };

  const setLanguage = useCallback(async (lang: string) => {
    try {
      await AsyncStorage.setItem('language', lang);
      setLanguageState(lang);
    } catch (error) {
      console.error('Language save error:', error);
    }
  }, []);

  const t = useCallback((key: string, params?: any): string => {
    const langTranslations = translations[language as keyof typeof translations] || translations.en;
    let translation = langTranslations[key as keyof typeof langTranslations] || key;
    
    if (params) {
      Object.keys(params).forEach(param => {
        translation = translation.replace(`{${param}}`, params[param]);
      });
    }
    
    return translation;
  }, [language]);

  return useMemo(() => ({
    language,
    setLanguage,
    t,
  }), [language, setLanguage, t]);
});import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string, params?: any) => string;
}

const translations = {
  en: {
    // Auth
    signIn: 'Sign In',
    signUp: 'Sign Up',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    fullName: 'Full Name',
    phoneNumber: 'Phone Number',
    createAccount: 'Create Account',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    signInWithOTP: 'Sign in with OTP',
    signInWithPassword: 'Sign in with Password',
    enterPhoneNumber: 'Enter Phone Number',
    enterOTP: 'Enter OTP',
    sendOTP: 'Send OTP',
    verifyOTP: 'Verify OTP',
    resendOTP: 'Resend OTP',
    haveAccount: 'Have an account?',
    
    // Common
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    ok: 'OK',
    loading: 'Loading...',
    
    // App
    yourHealthAssistant: 'Your Health Assistant',
    joinClarifAI: 'Join ClarifAI Today',
    
    // Home
    goodMorning: 'Good Morning',
    user: 'User',
    quickActions: 'Quick Actions',
    emergency: 'Emergency',
    scanDocument: 'Scan Document',
    reminders: 'Reminders',
    reports: 'Reports',
    todayReminders: "Today's Reminders",
    recentReports: 'Recent Reports',
    seeAll: 'See All',
    noRemindersToday: 'No reminders for today',
    noReportsYet: 'No reports yet',
    scanFirstDocument: 'Scan your first document',
    startScanning: 'Start Scanning',
    healthOverview: 'Health Overview',
    totalReports: 'Total Reports',
    activeReminders: 'Active Reminders',
    
    // Scanner
    documentScanner: 'Document Scanner',
    scanMedicalDocuments: 'Scan medical documents and get AI explanations',
    scanOptions: 'Scan Options',
    takePhoto: 'Take Photo',
    chooseFromGallery: 'Choose from Gallery',
    processingDocument: 'Processing Document...',
    extractingText: 'Extracting text and analyzing content',
    extractedText: 'Extracted Text',
    askAIAboutDocument: 'Ask AI about this document',
    scanningTips: 'Scanning Tips',
    tip1: 'Ensure good lighting and clear text',
    tip2: 'Hold the camera steady',
    tip3: 'Capture the entire document',
    tip4: 'Avoid shadows and glare',
    recentScans: 'Recent Scans',
    viewAll: 'View All',
    viewPreviousScans: 'View previous scans',
    
    // Reports
    medicalReports: 'Medical Reports',
    reportsCount: '{count} reports found',
    searchReports: 'Search reports...',
    askAI: 'Ask AI',
    loadingReports: 'Loading reports...',
    
    // Reminders
    medicationReminders: 'Medication Reminders',
    noRemindersYet: 'No reminders yet',
    addFirstReminder: 'Add your first medication reminder',
    addReminder: 'Add Reminder',
    editReminder: 'Edit Reminder',
    deleteReminder: 'Delete Reminder',
    confirmDeleteReminder: 'Are you sure you want to delete this reminder?',
    medicationName: 'Medication Name',
    dosage: 'Dosage',
    time: 'Time',
    notes: 'Notes',
    enterMedicationName: 'Enter medication name',
    enterDosage: 'e.g., 1 tablet, 5ml',
    additionalNotes: 'Additional notes (optional)',
    nextDose: 'Next dose',
    daily: 'Daily',
    
    // Chat
    aiGreeting: 'Hello! I can help you understand your medical report "{title}". What would you like to know?',
    askAboutReport: 'Ask about this report...',
    suggestedQuestions: 'Suggested Questions',
    explainTerms: 'Explain medical terms in simple language',
    whatDoesThisMean: 'What does this diagnosis mean?',
    nextSteps: 'What are the recommended next steps?',
    sideEffects: 'What are potential side effects?',
    aiTyping: 'AI is typing...',
    loadingReport: 'Loading report...',
    
    // Emergency
    emergencyAlert: 'Emergency Alert',
    confirmEmergencyAlert: 'This will notify your emergency contacts and share your location. Continue?',
    sendEmergencyAlert: 'Send Emergency Alert',
    emergencyAlertDescription: 'This will immediately notify your emergency contacts with your current location and medical information.',
    alertWillBeSentIn: 'Alert will be sent in',
    emergencyAlertSent: 'Emergency Alert Sent',
    emergencyContactsNotified: 'Your emergency contacts have been notified with your location and medical information.',
    callEmergencyServices: 'Call Emergency Services',
    confirmCallEmergency: 'This will call emergency services (911). Continue?',
    call911: 'Call 911',
    textLocation: 'Text Location',
    currentLocation: 'Current Location',
    coordinates: 'Coordinates',
    emergencyContacts: 'Emergency Contacts',
    medicalInformation: 'Medical Information',
    bloodType: 'Blood Type',
    allergies: 'Allergies',
    medications: 'Medications',
    none: 'None',
    seeReports: 'See Reports',
    call: 'Call',
    
    // Profile
    account: 'Account',
    personalInfo: 'Personal Information',
    editProfile: 'Edit your profile details',
    manageContacts: 'Manage emergency contacts',
    preferences: 'Preferences',
    notifications: 'Notifications',
    manageNotifications: 'Manage notification settings',
    language: 'Language',
    currentLanguage: 'Select your preferred language',
    selectLanguage: 'Select Language',
    support: 'Support',
    contactSupport: 'Contact Support',
    getHelp: 'Get help and support',
    aboutApp: 'About ClarifAI',
    version: 'Version',
    logout: 'Logout',
    confirmLogout: 'Are you sure you want to logout?',
    
    // Errors
    fillAllFields: 'Please fill in all fields',
    fillRequiredFields: 'Please fill in all required fields',
    passwordsDoNotMatch: 'Passwords do not match',
    passwordTooShort: 'Password must be at least 6 characters',
    loginFailed: 'Login failed. Please try again.',
    signupFailed: 'Signup failed. Please try again.',
    enterValidPhone: 'Please enter a valid phone number',
    otpSendFailed: 'Failed to send OTP. Please try again.',
    enterCompleteOTP: 'Please enter the complete 6-digit OTP',
    otpVerificationFailed: 'OTP verification failed. Please try again.',
    cameraPermissionRequired: 'Camera permission is required to take photos',
    imagePickerFailed: 'Failed to pick image. Please try again.',
    noTextFound: 'No text found in the image. Please try with a clearer image.',
    ocrProcessingFailed: 'Failed to process document. Please try again.',
    
    // Loading states
    signingIn: 'Signing In...',
    creatingAccount: 'Creating Account...',
    sendingOTP: 'Sending OTP...',
    verifying: 'Verifying...',
  },
  
  // Add other languages (ta, hi, ml) with similar structure
  ta: {
    signIn: 'உள்நுழைய',
    signUp: 'பதிவு செய்ய',
    email: 'மின்னஞ்சல்',
    password: 'கடவுச்சொல்',
    // ... add more Tamil translations
  },
  
  hi: {
    signIn: 'साइन इन करें',
    signUp: 'साइन अप करें',
    email: 'ईमेल',
    password: 'पासवर्ड',
    // ... add more Hindi translations
  },
  
  ml: {
    signIn: 'സൈൻ ഇൻ',
    signUp: 'സൈൻ അപ്പ്',
    email: 'ഇമെയിൽ',
    password: 'പാസ്‌വേഡ്',
    // ... add more Malayalam translations
  },
};

export const [LanguageProvider, useLanguage] = createContextHook<LanguageContextType>(() => {
  const [language, setLanguageState] = useState('en');

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('language');
      if (savedLanguage) {
        setLanguageState(savedLanguage);
      }
    } catch (error) {
      console.error('Language load error:', error);
    }
  };

  const setLanguage = useCallback(async (lang: string) => {
    try {
      await AsyncStorage.setItem('language', lang);
      setLanguageState(lang);
    } catch (error) {
      console.error('Language save error:', error);
    }
  }, []);

  const t = useCallback((key: string, params?: any): string => {
    const langTranslations = translations[language as keyof typeof translations] || translations.en;
    let translation = langTranslations[key as keyof typeof langTranslations] || key;
    
    if (params) {
      Object.keys(params).forEach(param => {
        translation = translation.replace(`{${param}}`, params[param]);
      });
    }
    
    return translation;
  }, [language]);

  return useMemo(() => ({
    language,
    setLanguage,
    t,
  }), [language, setLanguage, t]);
});