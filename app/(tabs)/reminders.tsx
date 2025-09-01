import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Switch,
  ScrollView,
} from 'react-native';
import { Plus, Clock, Edit, Trash2, Bell, Calendar, ChevronDown, X } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReminders } from '@/contexts/ReminderContext';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';

export default function RemindersScreen() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState<any>(null);
  const [formData, setFormData] = useState({
    medicationName: '',
    dosage: '',
    frequency: 'daily',
    times: [new Date()],
    notes: '',
    foodTiming: 'with_food',
    duration: '7',
    repeatPattern: 'daily',
  });
  const [selectedTimeIndex, setSelectedTimeIndex] = useState(0);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const { t } = useLanguage();
  const { reminders, addReminder, updateReminder, deleteReminder } = useReminders();

  const handleSaveReminder = () => {
    if (!formData.medicationName || !formData.dosage) {
      Alert.alert(t('error'), t('fillRequiredFields'));
      return;
    }

    const reminderData = {
      ...formData,
      time: formatTime(formData.times[0]), // Keep backward compatibility
      times: formData.times.map(time => formatTime(time)),
      isActive: true,
      nextDose: calculateNextDose(formData.times[0], formData.frequency),
    };

    if (editingReminder) {
      updateReminder(editingReminder.id, reminderData);
    } else {
      addReminder(reminderData);
    }

    resetForm();
  };

  const calculateNextDose = (time: Date, frequency: string) => {
    const nextDose = new Date();
    nextDose.setHours(time.getHours(), time.getMinutes(), 0, 0);
    
    if (nextDose <= new Date()) {
      nextDose.setDate(nextDose.getDate() + 1);
    }
    
    return nextDose.toISOString();
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setFormData(prev => ({
        ...prev,
        times: prev.times.map((time, index) => 
          index === selectedTimeIndex ? selectedTime : time
        )
      }));
    }
  };

  const addTime = () => {
    setFormData(prev => ({
      ...prev,
      times: [...prev.times, new Date()]
    }));
  };

  const removeTime = (index: number) => {
    if (formData.times.length > 1) {
      setFormData(prev => ({
        ...prev,
        times: prev.times.filter((_, i) => i !== index)
      }));
    }
  };

  const resetForm = () => {
    setFormData({
      medicationName: '',
      dosage: '',
      frequency: 'daily',
      times: [new Date()],
      notes: '',
      foodTiming: 'with_food',
      duration: '7',
      repeatPattern: 'daily',
    });
    setEditingReminder(null);
    setShowAddModal(false);
  };

  const handleEditReminder = (reminder: any) => {
    const times = reminder.times ? 
      reminder.times.map((time: string) => new Date(`2000-01-01T${time}:00`)) : 
      [new Date()];
    
    setFormData({
      medicationName: reminder.medicationName,
      dosage: reminder.dosage,
      frequency: reminder.frequency,
      times: times,
      notes: reminder.notes || '',
      foodTiming: reminder.foodTiming || 'with_food',
      duration: reminder.duration || '7',
      repeatPattern: reminder.repeatPattern || 'daily',
    });
    setEditingReminder(reminder);
    setShowAddModal(true);
  };

  const handleDeleteReminder = (id: string) => {
    Alert.alert(
      t('deleteReminder'),
      t('confirmDeleteReminder'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('delete'), 
          style: 'destructive',
          onPress: () => deleteReminder(id)
        }
      ]
    );
  };

  const toggleReminderActive = (id: string, isActive: boolean) => {
    updateReminder(id, { isActive });
  };

  const renderReminderItem = ({ item }: { item: any }) => (
    <View style={styles.reminderCard}>
      <View style={styles.reminderHeader}>
        <View style={styles.reminderInfo}>
          <Text style={styles.medicationName}>{item.medicationName}</Text>
          <Text style={styles.dosage}>{item.dosage}</Text>
        </View>
        <Switch
          value={item.isActive}
          onValueChange={(value) => toggleReminderActive(item.id, value)}
          trackColor={{ false: '#D1D5DB', true: '#10B981' }}
          thumbColor={item.isActive ? '#FFFFFF' : '#F3F4F6'}
        />
      </View>

      <View style={styles.reminderDetails}>
        <View style={styles.detailItem}>
          <Clock size={16} color="#6B7280" />
          <Text style={styles.detailText}>
{item.times ? item.times.join(', ') : item.time} • {t(item.frequency)}
          </Text>
        </View>
        
        {item.nextDose && (
          <View style={styles.detailItem}>
            <Calendar size={16} color="#6B7280" />
            <Text style={styles.detailText}>
              {t('nextDose')}: {new Date(item.nextDose).toLocaleDateString()}
            </Text>
          </View>
        )}
      </View>

      {item.notes && (
        <Text style={styles.notes}>{item.notes}</Text>
      )}

      <View style={styles.reminderActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleEditReminder(item)}
        >
          <Edit size={16} color="#2563EB" />
          <Text style={styles.actionText}>{t('edit')}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeleteReminder(item.id)}
        >
          <Trash2 size={16} color="#EF4444" />
          <Text style={[styles.actionText, { color: '#EF4444' }]}>{t('delete')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Bell size={64} color="#D1D5DB" />
      <Text style={styles.emptyTitle}>{t('noRemindersYet')}</Text>
      <Text style={styles.emptySubtitle}>{t('addFirstReminder')}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('medicationReminders')}</Text>
        <Text style={styles.subtitle}>
          {t('activeReminders', { count: reminders.filter(r => r.isActive).length })}
        </Text>
      </View>

      <FlatList
        data={reminders}
        renderItem={renderReminderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddModal(true)}
      >
        <Plus size={24} color="white" />
      </TouchableOpacity>

      {/* Add/Edit Reminder Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={resetForm}>
              <Text style={styles.cancelButton}>{t('cancel')}</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingReminder ? t('editReminder') : t('addReminder')}
            </Text>
            <TouchableOpacity onPress={handleSaveReminder}>
              <Text style={styles.saveButton}>{t('save')}</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('medicationName')} *</Text>
              <TextInput
                style={styles.input}
                value={formData.medicationName}
                onChangeText={(text) => setFormData(prev => ({ ...prev, medicationName: text }))}
                placeholder={t('enterMedicationName')}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('dosage')} *</Text>
              <TextInput
                style={styles.input}
                value={formData.dosage}
                onChangeText={(text) => setFormData(prev => ({ ...prev, dosage: text }))}
                placeholder="1 tablet, 5ml, etc."
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.timesHeader}>
                <Text style={styles.inputLabel}>Times</Text>
                <TouchableOpacity style={styles.addTimeButton} onPress={addTime}>
                  <Plus size={16} color="#2563EB" />
                  <Text style={styles.addTimeText}>Add Time</Text>
                </TouchableOpacity>
              </View>
              
              {formData.times.map((time, index) => (
                <View key={index} style={styles.timeRow}>
                  <TouchableOpacity
                    style={[styles.timeButton, { flex: 1 }]}
                    onPress={() => {
                      setSelectedTimeIndex(index);
                      setShowTimePicker(true);
                    }}
                  >
                    <Clock size={20} color="#6B7280" />
                    <Text style={styles.timeButtonText}>{formatTime(time)}</Text>
                    <ChevronDown size={20} color="#6B7280" />
                  </TouchableOpacity>
                  
                  {formData.times.length > 1 && (
                    <TouchableOpacity
                      style={styles.removeTimeButton}
                      onPress={() => removeTime(index)}
                    >
                      <X size={16} color="#EF4444" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Food Timing</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.foodTiming}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, foodTiming: value }))}
                  style={styles.picker}
                >
                  <Picker.Item label="With Food" value="with_food" />
                  <Picker.Item label="Before Food" value="before_food" />
                  <Picker.Item label="After Food" value="after_food" />
                  <Picker.Item label="Empty Stomach" value="empty_stomach" />
                  <Picker.Item label="Anytime" value="anytime" />
                </Picker>
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Duration (days)</Text>
              <TextInput
                style={styles.input}
                value={formData.duration}
                onChangeText={(text) => setFormData(prev => ({ ...prev, duration: text }))}
                placeholder="7"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Repeat Pattern</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.repeatPattern}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, repeatPattern: value }))}
                  style={styles.picker}
                >
                  <Picker.Item label="Daily" value="daily" />
                  <Picker.Item label="Twice Daily" value="twice_daily" />
                  <Picker.Item label="Three Times Daily" value="three_times_daily" />
                  <Picker.Item label="Weekly" value="weekly" />
                  <Picker.Item label="As Needed" value="as_needed" />
                </Picker>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('notes')}</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.notes}
                onChangeText={(text) => setFormData(prev => ({ ...prev, notes: text }))}
                placeholder="Additional instructions or notes"
                multiline
                numberOfLines={3}
              />
            </View>
            
            {showTimePicker && (
              <DateTimePicker
                value={formData.times[selectedTimeIndex]}
                mode="time"
                is24Hour={false}
                display="default"
                onChange={onTimeChange}
              />
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  listContainer: {
    padding: 24,
  },
  reminderCard: {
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
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reminderInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  dosage: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  reminderDetails: {
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  notes: {
    fontSize: 14,
    color: '#374151',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  reminderActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563EB',
    marginLeft: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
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
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  cancelButton: {
    fontSize: 16,
    color: '#6B7280',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563EB',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 48,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
    minHeight: 48,
  },
  timeButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },
  pickerContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    paddingHorizontal: 16,
  },
  timesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    gap: 4,
  },
  addTimeText: {
    fontSize: 14,
    color: '#2563EB',
    fontWeight: '500',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  removeTimeButton: {
    padding: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
  },
});