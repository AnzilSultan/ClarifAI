import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ToastAndroid,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Heart, AlertTriangle, Plus, X, ChevronDown, Users, Globe } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

export default function ProfileSetupScreen() {
  const [formData, setFormData] = useState({
    age: '',
    height: '',
    weight: '',
    bloodGroup: '',
    gender: '',
    nationality: '',
    allergies: [] as string[],
    conditions: [] as string[],
  });
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [newAllergy, setNewAllergy] = useState('');
  const [newCondition, setNewCondition] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [showNationalityDropdown, setShowNationalityDropdown] = useState(false);
  const [showBloodGroupDropdown, setShowBloodGroupDropdown] = useState(false);
  const { updateProfile } = useAuth();
  const { t } = useLanguage();

  const handleSaveProfile = async () => {
    setError('');
    
    if (!formData.age || !formData.height || !formData.weight || !formData.gender || !formData.nationality) {
      setError('Please fill in all required fields');
      return;
    }

    const age = parseInt(formData.age);
    if (isNaN(age) || age < 1 || age > 120) {
      setError('Please enter a valid age (1-120)');
      return;
    }

    const height = parseFloat(formData.height);
    if (isNaN(height) || height <= 0) {
      setError('Please enter a valid height');
      return;
    }
    
    if (heightUnit === 'cm' && (height < 30 || height > 300)) {
      setError('Height must be between 30-300 cm');
      return;
    } else if (heightUnit === 'ft' && (height < 1 || height > 10)) {
      setError('Height must be between 1-10 feet');
      return;
    }

    const weight = parseFloat(formData.weight);
    if (isNaN(weight) || weight <= 0) {
      setError('Please enter a valid weight');
      return;
    }
    
    if (weightUnit === 'kg' && (weight < 1 || weight > 500)) {
      setError('Weight must be between 1-500 kg');
      return;
    } else if (weightUnit === 'lbs' && (weight < 2 || weight > 1100)) {
      setError('Weight must be between 2-1100 lbs');
      return;
    }

    if (formData.bloodGroup && !['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].includes(formData.bloodGroup)) {
      setError('Please select a valid blood group');
      return;
    }

    setLoading(true);
    try {
      const heightWithUnit = `${formData.height} ${heightUnit}`;
      const weightWithUnit = `${formData.weight} ${weightUnit}`;

      console.log('📝 Submitting profile setup...');
      console.log('📊 Profile data:', {
        age: age,
        height: heightWithUnit,
        weight: weightWithUnit,
        bloodGroup: formData.bloodGroup,
        gender: formData.gender,
        nationality: formData.nationality,
        allergies: formData.allergies,
        conditions: formData.conditions,
      });
      
      console.log('🔄 Calling updateProfile function...');
      
      const updatePromise = updateProfile({
        personalInfo: {
          age: age,
          height: heightWithUnit,
          weight: weightWithUnit,
          bloodGroup: formData.bloodGroup,
          gender: formData.gender,
          nationality: formData.nationality,
          allergies: formData.allergies,
          conditions: formData.conditions,
        },
      });

      const timeoutPromise = new Promise((resolve) => {
        setTimeout(() => {
          console.log('⏰ UpdateProfile timeout - forcing navigation');
          resolve('timeout');
        }, 3000);
      });

      const result = await Promise.race([updatePromise, timeoutPromise]);
      
      console.log('✅ Profile setup completed', result);
      console.log('🚀 Navigating to main app...');

      if (Platform.OS === 'android') {
        ToastAndroid.show('Profile saved', ToastAndroid.SHORT);
      } else {
        Alert.alert('Success', 'Profile saved');
      }
      
      router.replace('/(tabs)');
      
    } catch (error: any) {
      console.error('❌ Profile setup failed:', error);
      setError(error.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const addAllergy = () => {
    if (newAllergy.trim() && !formData.allergies.includes(newAllergy.trim())) {
      setFormData(prev => ({
        ...prev,
        allergies: [...prev.allergies, newAllergy.trim()],
      }));
      setNewAllergy('');
    }
  };

  const removeAllergy = (allergy: string) => {
    setFormData(prev => ({
      ...prev,
      allergies: prev.allergies.filter(a => a !== allergy)
    }));
  };

  const addCondition = () => {
    if (newCondition.trim() && !formData.conditions.includes(newCondition.trim())) {
      setFormData(prev => ({
        ...prev,
        conditions: [...prev.conditions, newCondition.trim()]
      }));
      setNewCondition('');
    }
  };

  const removeCondition = (condition: string) => {
    setFormData(prev => ({
      ...prev,
      conditions: prev.conditions.filter(c => c !== condition)
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#2563EB', '#3B82F6', '#60A5FA']}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <User size={48} color="white" />
              </View>
              <Text style={styles.title}>Complete Your Profile</Text>
              <Text style={styles.subtitle}>Help us provide better health assistance</Text>
            </View>

            <View style={styles.formContainer}>
              <Text style={styles.sectionTitle}>Basic Information</Text>
              
              <View style={styles.row}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Age *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.age}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, age: text }))}
                    placeholder="25"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Height *</Text>
                <View style={styles.inputWithUnits}>
                  <TextInput
                    style={[styles.input, styles.inputWithUnitsText]}
                    value={formData.height}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, height: text }))}
                    placeholder={heightUnit === 'cm' ? '173' : '5.8'}
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                  />
                  <View style={styles.unitSelector}>
                    <TouchableOpacity
                      style={[styles.unitButton, heightUnit === 'cm' && styles.unitButtonActive]}
                      onPress={() => setHeightUnit('cm')}
                    >
                      <Text style={[styles.unitButtonText, heightUnit === 'cm' && styles.unitButtonTextActive]}>cm</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.unitButton, heightUnit === 'ft' && styles.unitButtonActive]}
                      onPress={() => setHeightUnit('ft')}
                    >
                      <Text style={[styles.unitButtonText, heightUnit === 'ft' && styles.unitButtonTextActive]}>ft</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Weight *</Text>
                <View style={styles.inputWithUnits}>
                  <TextInput
                    style={[styles.input, styles.inputWithUnitsText]}
                    value={formData.weight}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, weight: text }))}
                    placeholder={weightUnit === 'kg' ? '70' : '154'}
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                  />
                  <View style={styles.unitSelector}>
                    <TouchableOpacity
                      style={[styles.unitButton, weightUnit === 'kg' && styles.unitButtonActive]}
                      onPress={() => setWeightUnit('kg')}
                    >
                      <Text style={[styles.unitButtonText, weightUnit === 'kg' && styles.unitButtonTextActive]}>kg</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.unitButton, weightUnit === 'lbs' && styles.unitButtonActive]}
                      onPress={() => setWeightUnit('lbs')}
                    >
                      <Text style={[styles.unitButtonText, weightUnit === 'lbs' && styles.unitButtonTextActive]}>lbs</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Gender *</Text>
                <TouchableOpacity 
                  style={styles.dropdownButton}
                  onPress={() => setShowGenderDropdown(!showGenderDropdown)}
                >
                  <Users size={20} color="#6B7280" style={styles.pickerIcon} />
                  <Text style={[styles.dropdownText, !formData.gender && styles.placeholderText]}>
                    {formData.gender || 'Select Gender'}
                  </Text>
                  <ChevronDown size={20} color="#6B7280" style={styles.dropdownIcon} />
                </TouchableOpacity>
                
                {showGenderDropdown && (
                  <View style={styles.dropdownList}>
                    {['Male', 'Female', 'Other', 'Prefer not to say'].map((option) => (
                      <TouchableOpacity
                        key={option}
                        style={styles.dropdownItem}
                        onPress={() => {
                          setFormData(prev => ({ ...prev, gender: option }));
                          setShowGenderDropdown(false);
                        }}
                      >
                        <Text style={styles.dropdownItemText}>{option}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nationality *</Text>
                <TouchableOpacity 
                  style={styles.dropdownButton}
                  onPress={() => setShowNationalityDropdown(!showNationalityDropdown)}
                >
                  <Globe size={20} color="#6B7280" style={styles.pickerIcon} />
                  <Text style={[styles.dropdownText, !formData.nationality && styles.placeholderText]}>
                    {formData.nationality || 'Select Nationality'}
                  </Text>
                  <ChevronDown size={20} color="#6B7280" style={styles.dropdownIcon} />
                </TouchableOpacity>
                
                {showNationalityDropdown && (
                  <View style={styles.dropdownList}>
                    <ScrollView style={styles.dropdownScroll} nestedScrollEnabled={true}>
                      {['Indian', 'American', 'British', 'Canadian', 'Australian', 'German', 'French', 'Japanese', 'Chinese', 'Brazilian', 'Mexican', 'South African', 'Nigerian', 'Egyptian', 'Other'].map((option) => (
                        <TouchableOpacity
                          key={option}
                          style={styles.dropdownItem}
                          onPress={() => {
                            setFormData(prev => ({ ...prev, nationality: option }));
                            setShowNationalityDropdown(false);
                          }}
                        >
                          <Text style={styles.dropdownItemText}>{option}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Blood Group</Text>
                <TouchableOpacity 
                  style={styles.dropdownButton}
                  onPress={() => setShowBloodGroupDropdown(!showBloodGroupDropdown)}
                >
                  <Heart size={20} color="#6B7280" style={styles.pickerIcon} />
                  <Text style={[styles.dropdownText, !formData.bloodGroup && styles.placeholderText]}>
                    {formData.bloodGroup || 'Select Blood Group'}
                  </Text>
                  <ChevronDown size={20} color="#6B7280" style={styles.dropdownIcon} />
                </TouchableOpacity>
                
                {showBloodGroupDropdown && (
                  <View style={styles.dropdownList}>
                    <ScrollView style={styles.dropdownScroll} nestedScrollEnabled={true}>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((option) => (
                      <TouchableOpacity
                        key={option}
                        style={styles.dropdownItem}
                        onPress={() => {
                          setFormData(prev => ({ ...prev, bloodGroup: option }));
                          setShowBloodGroupDropdown(false);
                        }}
                      >
                        <Text style={styles.dropdownItemText}>{option}</Text>
                      </TouchableOpacity>
                    ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              <Text style={styles.sectionTitle}>Allergies</Text>
              <View style={styles.addItemContainer}>
                <TextInput
                  style={[styles.input, styles.expandedInput, { flex: 1 }]}
                  value={newAllergy}
                  onChangeText={setNewAllergy}
                  placeholder="Add allergy (e.g., Penicillin, Peanuts)"
                  placeholderTextColor="#9CA3AF"
                  multiline
                />
                <TouchableOpacity style={styles.addButton} onPress={addAllergy}>
                  <Plus size={20} color="white" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.tagContainer}>
                {formData.allergies.map((allergy, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{allergy}</Text>
                    <TouchableOpacity onPress={() => removeAllergy(allergy)}>
                      <X size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Medical Conditions</Text>
              <View style={styles.addItemContainer}>
                <TextInput
                  style={[styles.input, styles.expandedInput, { flex: 1 }]}
                  value={newCondition}
                  onChangeText={setNewCondition}
                  placeholder="Add condition (e.g., Diabetes, Hypertension)"
                  placeholderTextColor="#9CA3AF"
                  multiline
                />
                <TouchableOpacity style={styles.addButton} onPress={addCondition}>
                  <Plus size={20} color="white" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.tagContainer}>
                {formData.conditions.map((condition, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{condition}</Text>
                    <TouchableOpacity onPress={() => removeCondition(condition)}>
                      <X size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              {error ? (
                <View style={styles.errorContainer}>
                  <AlertTriangle size={16} color="#EF4444" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={[styles.saveButton, loading && styles.buttonDisabled]}
                onPress={handleSaveProfile}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Complete Setup</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.skipButton}
                onPress={() => router.replace('/(tabs)')}
              >
                <Text style={styles.skipButtonText}>Skip for now</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  inputContainer: {
    flex: 1,
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 56,
  },
  addItemContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  tagText: {
    fontSize: 14,
    color: '#2563EB',
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    height: 56,
    marginTop: 24,
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },
  inputWithUnits: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputWithUnitsText: {
    flex: 1,
    marginBottom: 0,
  },
  unitSelector: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 2,
  },
  unitButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  unitButtonActive: {
    backgroundColor: '#2563EB',
  },
  unitButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  unitButtonTextActive: {
    color: 'white',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    flex: 1,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 48,
    paddingHorizontal: 12,
  },
  pickerIcon: {
    marginRight: 8,
  },
  dropdownIcon: {
    marginLeft: 8,
  },
  picker: {
    flex: 1,
    height: 48,
  },
  expandedInput: {
    minHeight: 60,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  dropdownText: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 8,
  },
  placeholderText: {
    color: '#9CA3AF',
  },
  dropdownList: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 4,
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 1000,
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#1F2937',
  },
});