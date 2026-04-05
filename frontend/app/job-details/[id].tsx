import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import * as DocumentPicker from 'expo-document-picker';
import axios from 'axios';
import { uploadToCloudinary } from '../utils/cloudinary';
import Toast from '../components/Toast';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function JobDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { sessionToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [job, setJob] = useState<any>(null);
  const [cvFile, setCvFile] = useState<any>(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'error' });

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    address_line1: '',
    pincode: '',
    experience: '1-3 Years',
    working_status: 'Not Working',
    organization_name: '',
    current_ctc: '',
    expected_ctc: '',
    notice_period: '15 Days',
  });

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/jobs/${id}`);
      setJob(response.data);
    } catch (error) {
      console.error('Error fetching job:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePickCV = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        setCvFile(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking CV:', error);
    }
  };

  const handleSubmit = async () => {
    if (!formData.full_name || !formData.phone || !formData.email || !cvFile) {
      setToast({ visible: true, message: 'Please fill all required fields and upload CV', type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      // Upload CV to Cloudinary
      const uploadResult = await uploadToCloudinary(
        cvFile.uri,
        cvFile.name,
        cvFile.mimeType,
        'cvs',
        sessionToken!
      );

      // Submit application
      await axios.post(
        `${BACKEND_URL}/api/applications`,
        {
          job_id: id,
          ...formData,
          cv_url: uploadResult.secure_url,
        },
        { headers: { Authorization: `Bearer ${sessionToken}` } }
      );

      setToast({ visible: true, message: 'Application submitted successfully!', type: 'success' });
      setTimeout(() => router.back(), 2000);
    } catch (error: any) {
      setToast({ visible: true, message: error.response?.data?.detail || 'Failed to submit application', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 100 }} />
      </SafeAreaView>
    );
  }

  if (!job) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Job not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Toast {...toast} onHide={() => setToast({ ...toast, visible: false })} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.content}>
          {!showForm ? (
            <>
              {/* Job Details */}
              <View style={styles.jobHeader}>
                <View style={styles.iconBadge}>
                  <Ionicons name="briefcase" size={32} color="#3b82f6" />
                </View>
                <Text style={styles.jobTitle}>{job.title}</Text>
                <Text style={styles.jobHotel}>{job.hotel_name}</Text>
              </View>

              <View style={styles.infoSection}>
                <View style={styles.infoItem}>
                  <Ionicons name="location" size={20} color="#6b7280" />
                  <Text style={styles.infoText}>{job.location}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Ionicons name="briefcase" size={20} color="#6b7280" />
                  <Text style={styles.infoText}>{job.experience}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Ionicons name="cash" size={20} color="#6b7280" />
                  <Text style={styles.infoText}>{job.salary}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Ionicons name="time" size={20} color="#6b7280" />
                  <Text style={styles.infoText}>{job.job_type}</Text>
                </View>
              </View>

              {job.description && (
                <View style={styles.descriptionSection}>
                  <Text style={styles.sectionTitle}>Job Description</Text>
                  <Text style={styles.description}>{job.description}</Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => setShowForm(true)}
              >
                <Text style={styles.applyButtonText}>Apply Now</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              {/* Application Form */}
              <View style={styles.form}>
                <Text style={styles.formTitle}>Application Form</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Full Name *"
                  value={formData.full_name}
                  onChangeText={(text) => setFormData({ ...formData, full_name: text })}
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

                <TextInput
                  style={styles.input}
                  placeholder="Address Line 1 *"
                  value={formData.address_line1}
                  onChangeText={(text) => setFormData({ ...formData, address_line1: text })}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Pincode *"
                  keyboardType="number-pad"
                  value={formData.pincode}
                  onChangeText={(text) => setFormData({ ...formData, pincode: text })}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Organization Name *"
                  value={formData.organization_name}
                  onChangeText={(text) => setFormData({ ...formData, organization_name: text })}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Current CTC *"
                  keyboardType="number-pad"
                  value={formData.current_ctc}
                  onChangeText={(text) => setFormData({ ...formData, current_ctc: text })}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Expected CTC *"
                  keyboardType="number-pad"
                  value={formData.expected_ctc}
                  onChangeText={(text) => setFormData({ ...formData, expected_ctc: text })}
                />

                <TouchableOpacity style={styles.uploadButton} onPress={handlePickCV}>
                  <Ionicons name="document" size={24} color="#3b82f6" />
                  <Text style={styles.uploadButtonText}>
                    {cvFile ? 'CV Selected' : 'Upload CV *'}
                  </Text>
                </TouchableOpacity>
                {cvFile && <Text style={styles.fileName}>{cvFile.name}</Text>}

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setShowForm(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <Text style={styles.submitButtonText}>Submit Application</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}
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
  jobHeader: {
    backgroundColor: 'white',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  iconBadge: {
    width: 80,
    height: 80,
    backgroundColor: '#eff6ff',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  jobTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  jobHotel: {
    fontSize: 16,
    color: '#3b82f6',
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: 'white',
    padding: 16,
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: 15,
    color: '#374151',
  },
  descriptionSection: {
    backgroundColor: 'white',
    padding: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  applyButton: {
    backgroundColor: '#3b82f6',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  form: {
    padding: 16,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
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
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#3b82f6',
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 16,
    gap: 8,
    marginBottom: 8,
  },
  uploadButtonText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '600',
  },
  fileName: {
    fontSize: 12,
    color: '#10b981',
    marginBottom: 12,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 40,
  },
});
