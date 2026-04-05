import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './context/AuthContext';
import axios from 'axios';
import Toast from './components/Toast';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function PostJob() {
  const router = useRouter();
  const { sessionToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'error' });

  const [formData, setFormData] = useState({
    hotel_name: '',
    contact_person: '',
    phone: '',
    email: '',
    title: '',
    department: 'F&B Service',
    location: '',
    salary: '',
    experience: '1-3 Years',
    vacancies: '1',
    accommodation_food: false,
    description: '',
  });

  const handleSubmit = async () => {
    if (!formData.hotel_name || !formData.title || !formData.location) {
      setToast({ visible: true, message: 'Please fill required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${BACKEND_URL}/api/jobs`,
        { ...formData, vacancies: parseInt(formData.vacancies) },
        { headers: { Authorization: `Bearer ${sessionToken}` } }
      );
      setToast({ visible: true, message: 'Job posted successfully!', type: 'success' });
      setTimeout(() => router.back(), 2000);
    } catch (error) {
      setToast({ visible: true, message: 'Failed to post job', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Toast {...toast} onHide={() => setToast({ ...toast, visible: false })} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post a Job</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.content}>
          <View style={styles.form}>
            <Text style={styles.sectionTitle}>Company Details</Text>

            <TextInput
              style={styles.input}
              placeholder="Hotel/Company Name *"
              value={formData.hotel_name}
              onChangeText={(text) => setFormData({ ...formData, hotel_name: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Contact Person Name *"
              value={formData.contact_person}
              onChangeText={(text) => setFormData({ ...formData, contact_person: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Phone Number *"
              keyboardType="phone-pad"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Email Address *"
              keyboardType="email-address"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
            />

            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Job Details</Text>

            <TextInput
              style={styles.input}
              placeholder="Job Position *"
              value={formData.title}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
            />

            <Text style={styles.label}>Department *</Text>
            <View style={styles.pickerContainer}>
              {['F&B Service', 'Kitchen', 'Housekeeping', 'Front Office'].map((dept) => (
                <TouchableOpacity
                  key={dept}
                  style={[
                    styles.pickerOption,
                    formData.department === dept && styles.pickerOptionActive,
                  ]}
                  onPress={() => setFormData({ ...formData, department: dept })}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      formData.department === dept && styles.pickerOptionTextActive,
                    ]}
                  >
                    {dept}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Job Location (City, State) *"
              value={formData.location}
              onChangeText={(text) => setFormData({ ...formData, location: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Salary Range (e.g., ₹20,000 - ₹25,000) *"
              value={formData.salary}
              onChangeText={(text) => setFormData({ ...formData, salary: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Number of Vacancies"
              keyboardType="number-pad"
              value={formData.vacancies}
              onChangeText={(text) => setFormData({ ...formData, vacancies: text })}
            />

            <TouchableOpacity
              style={styles.checkbox}
              onPress={() =>
                setFormData({ ...formData, accommodation_food: !formData.accommodation_food })
              }
            >
              <Ionicons
                name={formData.accommodation_food ? 'checkbox' : 'square-outline'}
                size={24}
                color="#3b82f6"
              />
              <Text style={styles.checkboxLabel}>Accommodation / Food Provided</Text>
            </TouchableOpacity>

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Job Description (Optional)"
              multiline
              numberOfLines={4}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
            />

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text style={styles.submitButtonText}>
                {loading ? 'Posting...' : 'Submit Job Post'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  content: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 12,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  pickerOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  pickerOptionActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  pickerOptionText: {
    fontSize: 13,
    color: '#374151',
  },
  pickerOptionTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#374151',
  },
  submitButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
