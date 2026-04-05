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
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './context/AuthContext';
import * as DocumentPicker from 'expo-document-picker';
import axios from 'axios';
import { uploadToCloudinary } from './utils/cloudinary';
import Toast from './components/Toast';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function Membership() {
  const router = useRouter();
  const { sessionToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [paymentScreenshot, setPaymentScreenshot] = useState<any>(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'error' });

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    city: '',
    payment_method: 'Google Pay',
    utr_number: '',
  });

  const handlePickScreenshot = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        setPaymentScreenshot(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking screenshot:', error);
    }
  };

  const handleSubmit = async () => {
    if (!formData.full_name || !formData.phone || !formData.utr_number || !paymentScreenshot) {
      setToast({ visible: true, message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      // Upload screenshot to Cloudinary
      const uploadResult = await uploadToCloudinary(
        paymentScreenshot.uri,
        paymentScreenshot.name,
        paymentScreenshot.mimeType,
        'payments',
        sessionToken!
      );

      // Submit membership
      await axios.post(
        `${BACKEND_URL}/api/memberships`,
        {
          ...formData,
          payment_screenshot_url: uploadResult.secure_url,
        },
        { headers: { Authorization: `Bearer ${sessionToken}` } }
      );

      setToast({ visible: true, message: 'Membership request submitted successfully!', type: 'success' });
      setTimeout(() => router.back(), 2000);
    } catch (error: any) {
      setToast({ visible: true, message: error.response?.data?.detail || 'Failed to submit', type: 'error' });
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
        <Text style={styles.headerTitle}>Membership</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.content}>
          {/* Pricing Card */}
          <View style={styles.pricingCard}>
            <View style={styles.pricingHeader}>
              <Text style={styles.pricingTitle}>Premium Access</Text>
              <Text style={styles.pricingAmount}>₹499</Text>
              <Text style={styles.pricingSubtitle}>One-time payment</Text>
            </View>
            <View style={styles.features}>
              {['View Candidate Profiles', 'Request Direct Resumes', 'Priority Support'].map((feature) => (
                <View key={feature} style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.sectionTitle}>Payment Details</Text>

            <TextInput
              style={styles.input}
              placeholder="Full Name *"
              value={formData.full_name}
              onChangeText={(text) => setFormData({ ...formData, full_name: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Mobile Number *"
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
              placeholder="City *"
              value={formData.city}
              onChangeText={(text) => setFormData({ ...formData, city: text })}
            />

            <Text style={styles.label}>Payment Method *</Text>
            <View style={styles.paymentMethods}>
              {['Google Pay', 'PhonePe', 'Paytm'].map((method) => (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.paymentMethod,
                    formData.payment_method === method && styles.paymentMethodActive,
                  ]}
                  onPress={() => setFormData({ ...formData, payment_method: method })}
                >
                  <Text
                    style={[
                      styles.paymentMethodText,
                      formData.payment_method === method && styles.paymentMethodTextActive,
                    ]}
                  >
                    {method}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="UTR Number (12 digits) *"
              keyboardType="number-pad"
              maxLength={12}
              value={formData.utr_number}
              onChangeText={(text) => setFormData({ ...formData, utr_number: text })}
            />

            <TouchableOpacity style={styles.uploadButton} onPress={handlePickScreenshot}>
              <Ionicons name="cloud-upload" size={24} color="#3b82f6" />
              <Text style={styles.uploadButtonText}>
                {paymentScreenshot ? 'Screenshot Selected' : 'Upload Payment Screenshot *'}
              </Text>
            </TouchableOpacity>
            {paymentScreenshot && (
              <Text style={styles.fileName}>{paymentScreenshot.name}</Text>
            )}

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.submitButtonText}>Submit Request</Text>
              )}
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
  pricingCard: {
    backgroundColor: '#3b82f6',
    margin: 16,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  pricingHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  pricingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  pricingAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
  },
  pricingSubtitle: {
    fontSize: 14,
    color: '#dbeafe',
  },
  features: {
    gap: 12,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 15,
    color: 'white',
    fontWeight: '500',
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
  paymentMethods: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  paymentMethod: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  paymentMethodActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  paymentMethodText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  paymentMethodTextActive: {
    color: 'white',
    fontWeight: '600',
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
