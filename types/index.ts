export interface User {
  uid: string;
  email: string;
  displayName?: string;
  phoneNumber?: string;
  photoURL?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Report {
  id: string;
  title: string;
  content: string;
  imageUri?: string;
  type: 'medical_document' | 'prescription' | 'lab_result' | 'other';
  userId: string;
  createdAt: string;
  updatedAt: string;
  aiAnalysis?: {
    summary: string;
    keyTerms: string[];
    recommendations: string[];
  };
}

export interface Reminder {
  id: string;
  userId: string;
  medicationName: string;
  dosage: string;
  frequency: 'daily' | 'twice_daily' | 'weekly' | 'as_needed';
  time: string; // HH:MM format
  notes?: string;
  isActive: boolean;
  nextDose?: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface EmergencyContact {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  relation: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  reportId: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: string;
}

export interface UserPreferences {
  userId: string;
  language: 'en' | 'ta' | 'hi' | 'ml';
  notificationsEnabled: boolean;
  emergencyAlertsEnabled: boolean;
  textToSpeechEnabled: boolean;
  fontSize: 'small' | 'medium' | 'large';
  highContrast: boolean;
  updatedAt: string;
}

export interface MedicalProfile {
  userId: string;
  bloodType?: string;
  allergies: string[];
  chronicConditions: string[];
  currentMedications: string[];
  emergencyNotes?: string;
  updatedAt: string;
}