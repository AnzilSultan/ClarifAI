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
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Heart, AlertTriangle, Plus, X } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Picker } from '@react-native-picker/picker';

export default function ProfileSetupScreen() {
  const [formData, setFormData] = useState({
    age: '',
    height: '',
    weight: '',
    bloodGroup: '',
    allergies: [] as string[],
    conditions: [] as string[],
  });
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [newAllergy, setNewAllergy] = useState('');
  const [newCondition, setNewCondition] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { updateProfile } = useAuth();
  const { t } = useLanguage();

  const handleSaveProfile = async () => {
    setError('');
    
    if (!formData.age || !formData.height || !formData.weight) {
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

    const weight = parseFloat(formData.weight);
    if (isNaN(weight) || weight <= 0) {
      setError('Please enter a valid weight');
      return;
    }

    setLoading(true);
    try {
      const heightWithUnit = `${formData.height} ${heightUnit}`;
      const weightWithUnit = `${formData.weight} ${weightUnit}`;
      
      await updateProfile({
        personalInfo: {
          age: age,
          height: heightWithUnit,
          weight: weightWithUnit,
          bloodGroup: formData.bloodGroup,
          allergies: formData.allergies,
          conditions: formData.conditions,
        },
      });
      router.replace('/(tabs)');
    } catch (error: any) {
      setError(error.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const addAllergy = () => {
    if (newAllergy.trim() && !formData.allergies.includes(newAllergy.trim())) {
      setFormData(prev => ({
        ...prev,
        allergies: [...prev.allergies, newAllergy.trim()]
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
      <LinearGradient
        colors={['#2563EB', '#3B82F6', '#60A5FA']}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <User size={48} color="white" />
              </View>
              <Text style={styles.title}>Complete Your Profile</Text>
              <Text style={styles.subtitle}>Help us provide better health assistance</Text>
            </View>

            <View style={styles.formContainer}>
              {/* Basic Info */}
              <Text style={styles.sectionTitle}>Basic Information</Text>
              
              <View style={styles.row}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Age *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.age}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, age: text }))}
                    placeholder="25"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Height with unit selector */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Height *</Text>
                <View style={styles.inputWithUnits}>
                  <TextInput
                    style={[styles.input, styles.inputWithUnitsText]}
                    value={formData.height}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, height: text }))}
                    placeholder={heightUnit === 'cm' ? '173' : '5.8'}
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

              {/* Weight with unit selector */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Weight *</Text>
                <View style={styles.inputWithUnits}>
                  <TextInput
                    style={[styles.input, styles.inputWithUnitsText]}
                    value={formData.weight}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, weight: text }))}
                    placeholder={weightUnit === 'kg' ? '70' : '154'}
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

              {/* Blood Group */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Blood Group</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={formData.bloodGroup}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, bloodGroup: value }))}
                    style={styles.picker}
                  >
                    <Picker.Item label="Select Blood Group" value="" />
                    <Picker.Item label="A+" value="A+" />
                    <Picker.Item label="A-" value="A-" />
                    <Picker.Item label="B+" value="B+" />
                    <Picker.Item label="B-" value="B-" />
                    <Picker.Item label="AB+" value="AB+" />
                    <Picker.Item label="AB-" value="AB-" />
                    <Picker.Item label="O+" value="O+" />
                    <Picker.Item label="O-" value="O-" />
                  </Picker>
                </View>
              </View>

              {/* Allergies */}
              <Text style={styles.sectionTitle}>Allergies</Text>
              <View style={styles.addItemContainer}>
                <TextInput
                  style={[styles.input, styles.expandedInput, { flex: 1 }]}
                  value={newAllergy}
                  onChangeText={setNewAllergy}
                  placeholder="Add allergy (e.g., Penicillin, Peanuts)"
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

              {/* Medical Conditions */}
              <Text style={styles.sectionTitle}>Medical Conditions</Text>
              <View style={styles.addItemContainer}>
                <TextInput
                  style={[styles.input, styles.expandedInput, { flex: 1 }]}
                  value={newCondition}
                  onChangeText={setNewCondition}
                  placeholder="Add condition (e.g., Diabetes, Hypertension)"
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
    justifyContent: 'center',
    padding: 24,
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
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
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
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    minHeight: 48,
  },
  picker: {
    height: 48,
  },
  expandedInput: {
    minHeight: 60,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
});