import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TextInput, TouchableOpacity, Alert, FlatList, Platform, ToastAndroid } from 'react-native';
import { router, Stack } from 'expo-router';
import { ArrowLeft, Plus, Phone, User, Edit, Trash2, Mail, Heart } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { getFirestore, collection, addDoc, doc, updateDoc, deleteDoc, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';

interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

export default function EmergencyContactsScreen() {
  const { user } = useAuth();
  const db = useMemo(() => getFirestore(), []);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);
  const [formData, setFormData] = useState({ name: '', relationship: '', phone: '', email: '' });
  const [saving, setSaving] = useState(false);

  const normalizePhone = (s: string) => s.replace(/[^\d+]/g, '');

  useEffect(() => {
    if (!user?.uid) return;
    const q = query(collection(db, 'users', user.uid, 'emergencyContacts'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      const list: EmergencyContact[] = snap.docs.map((d) => ({
        id: d.id,
        name: (d.get('name') as string) || '',
        relationship: (d.get('relationship') as string) || '',
        phone: (d.get('phone') as string) || '',
        email: (d.get('email') as string) || '',
      }));
      setContacts(list);
    });
    return unsub;
  }, [db, user?.uid]);

  const resetForm = () => {
    setFormData({ name: '', relationship: '', phone: '', email: '' });
    setEditingContact(null);
    setShowAddForm(false);
  };

  const handleSaveContact = async () => {
    if (!user?.uid) {
      Alert.alert('Error', 'You must be logged in to manage contacts.');
      return;
    }
    const name = formData.name.trim();
    const relationship = formData.relationship.trim();
    const phone = formData.phone.trim();
    const email = formData.email.trim();

    if (!name || !phone) {
      Alert.alert('Error', 'Please fill in name and phone number.');
      return;
    }
    const phoneOk = /^\+?[0-9\-\s]{7,15}$/.test(phone);
    if (!phoneOk) {
      Alert.alert('Invalid Phone', 'Enter a valid phone number.');
      return;
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      Alert.alert('Invalid Email', 'Enter a valid email address.');
      return;
    }

    try {
      setSaving(true);
      const normalizedNew = normalizePhone(phone);
      if (editingContact) {
        const exists = contacts.some(
          (c) => c.id !== editingContact.id && normalizePhone(c.phone) === normalizedNew
        );
        if (exists) {
          Alert.alert('Duplicate Number', 'This phone number is already saved for another contact.');
          setSaving(false);
          return;
        }
      } else {
        const exists = contacts.some((c) => normalizePhone(c.phone) === normalizedNew);
        if (exists) {
          Alert.alert('Duplicate Number', 'This phone number is already saved for another contact.');
          setSaving(false);
          return;
        }
      }

      if (editingContact) {
        const op = updateDoc(doc(db, 'users', user.uid, 'emergencyContacts', editingContact.id), {
          name,
          relationship,
          phone,
          email,
        });
        await Promise.race([
          op.catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 5000)),
        ]);
        if (Platform.OS === 'android') {
          ToastAndroid.show('Contact updated', ToastAndroid.SHORT);
        } else {
          Alert.alert('Success', 'Contact updated.');
        }
        resetForm();
        if (router.canGoBack()) {
          router.back();
        }
      } else {
        if (contacts.length >= 5) {
          Alert.alert('Limit Reached', 'You can add up to 5 emergency contacts.');
          setSaving(false);
          return;
        }
        const op = addDoc(collection(db, 'users', user.uid, 'emergencyContacts'), {
          name,
          relationship,
          phone,
          email,
          createdAt: Timestamp.now(),
        });
        await Promise.race([
          op.catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 5000)),
        ]);
        if (Platform.OS === 'android') {
          ToastAndroid.show('Contact added', ToastAndroid.SHORT);
        } else {
          Alert.alert('Success', 'Contact added.');
        }
        resetForm();
        if (router.canGoBack()) {
          router.back();
        }
      }
    } catch (e) {
      console.error('Save contact error:', e);
      Alert.alert('Error', 'Failed to save contact. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditContact = (contact: EmergencyContact) => {
    setFormData({ name: contact.name, relationship: contact.relationship, phone: contact.phone, email: contact.email || '' });
    setEditingContact(contact);
    setShowAddForm(true);
  };

  const handleDeleteContact = (contactId: string) => {
    const contact = contacts.find((c) => c.id === contactId);
    Alert.alert('Delete Contact', `Are you sure you want to delete ${contact?.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (!user?.uid) return;
          try {
            await deleteDoc(doc(db, 'users', user.uid, 'emergencyContacts', contactId));
          } catch (e) {
            Alert.alert('Error', 'Failed to delete contact.');
          }
        },
      },
    ]);
  };

  const renderContactItem = ({ item }: { item: EmergencyContact }) => (
    <View style={styles.contactCard}>
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{item.name}</Text>
        <Text style={styles.contactRelationship}>{item.relationship}</Text>
        <View style={styles.contactDetails}>
          <Phone size={16} color="#6B7280" />
          <Text style={styles.contactPhone}>{item.phone}</Text>
        </View>
        {!!item.email && <Text style={styles.contactEmail}>{item.email}</Text>}
      </View>
      <View style={styles.contactActions}>
        <TouchableOpacity style={styles.actionButton} onPress={() => handleEditContact(item)}>
          <Edit size={18} color="#2563EB" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => handleDeleteContact(item.id)}>
          <Trash2 size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <User size={64} color="#D1D5DB" />
      <Text style={styles.emptyTitle}>No Emergency Contacts</Text>
      <Text style={styles.emptySubtitle}>
        Add emergency contacts to ensure help can reach you quickly in case of an emergency.
      </Text>
      <TouchableOpacity style={styles.addFirstButton} onPress={() => setShowAddForm(true)}>
        <Text style={styles.addFirstButtonText}>Add First Contact</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false, title: 'Emergency Contacts' }} />
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.title}>Emergency Contacts</Text>
          {!showAddForm && (
            <TouchableOpacity onPress={() => setShowAddForm(true)}>
              <Plus size={24} color="#2563EB" />
            </TouchableOpacity>
          )}
        </View>

      {showAddForm ? (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.formSection}>
            <Text style={styles.formTitle}>{editingContact ? 'Edit Contact' : 'Add Emergency Contact'}</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <View style={styles.inputWithIcon}>
                <User size={20} color="#6B7280" style={styles.inputIcon} />
                <TextInput 
                  style={[styles.input, styles.inputWithIconText]} 
                  value={formData.name} 
                  onChangeText={(text) => setFormData((p) => ({ ...p, name: text }))} 
                  placeholder="Enter full name" 
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Relationship *</Text>
              <View style={styles.inputWithIcon}>
                <Heart size={20} color="#6B7280" style={styles.inputIcon} />
                <TextInput 
                  style={[styles.input, styles.inputWithIconText]} 
                  value={formData.relationship} 
                  onChangeText={(text) => setFormData((p) => ({ ...p, relationship: text }))} 
                  placeholder="e.g., Spouse, Parent, Sibling, Friend" 
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number *</Text>
              <View style={styles.inputWithIcon}>
                <Phone size={20} color="#6B7280" style={styles.inputIcon} />
                <TextInput 
                  style={[styles.input, styles.inputWithIconText]} 
                  value={formData.phone} 
                  onChangeText={(text) => setFormData((p) => ({ ...p, phone: text }))} 
                  placeholder="Enter phone number" 
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad" 
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email (Optional)</Text>
              <View style={styles.inputWithIcon}>
                <Mail size={20} color="#6B7280" style={styles.inputIcon} />
                <TextInput 
                  style={[styles.input, styles.inputWithIconText]} 
                  value={formData.email} 
                  onChangeText={(text) => setFormData((p) => ({ ...p, email: text }))} 
                  placeholder="Enter email address" 
                  placeholderTextColor="#9CA3AF"
                  keyboardType="email-address" 
                  autoCapitalize="none" 
                />
              </View>
            </View>

            <View style={styles.formActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveButton, saving && styles.saveButtonDisabled]} onPress={saving ? undefined : handleSaveContact} disabled={saving}>
                <Text style={styles.saveButtonText}>{saving ? 'Saving...' : editingContact ? 'Update' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      ) : (
        <FlatList data={contacts} renderItem={renderContactItem} keyExtractor={(item) => item.id} contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false} ListEmptyComponent={renderEmptyState} />
      )}
    </SafeAreaView>
    </>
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
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
  content: {
    flex: 1,
  },
  listContainer: {
    padding: 24,
  },
  contactCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  contactRelationship: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
    marginBottom: 8,
  },
  contactDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  contactPhone: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  contactEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  contactActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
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
    lineHeight: 22,
  },
  addFirstButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  addFirstButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  formSection: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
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
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
    marginBottom: 32,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 48,
  },
  inputIcon: {
    marginRight: 12,
  },
  inputWithIconText: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: 'transparent',
    borderWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
});