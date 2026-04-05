import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './context/AuthContext';
import axios from 'axios';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Candidate {
  candidate_id: string;
  name: string;
  position: string;
  experience: string;
  location: string;
  skills: string[];
  email?: string;
  phone?: string;
}

export default function Candidates() {
  const router = useRouter();
  const { sessionToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/candidates`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      setCandidates(response.data.candidates);
      setHasAccess(response.data.has_access);
    } catch (error) {
      console.error('Error fetching candidates:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Candidate Profiles</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Alert */}
      {!hasAccess && (
        <View style={styles.alert}>
          <Ionicons name="lock-closed" size={20} color="#d97706" />
          <View style={{ flex: 1 }}>
            <Text style={styles.alertTitle}>Premium Feature</Text>
            <Text style={styles.alertText}>
              Contact details are hidden. Purchase membership to request access.
            </Text>
          </View>
        </View>
      )}

      <ScrollView style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.candidatesGrid}>
            {candidates.map((candidate) => (
              <View key={candidate.candidate_id} style={styles.candidateCard}>
                <View style={styles.avatarContainer}>
                  <Ionicons name="person" size={32} color="#6b7280" />
                </View>

                <Text style={styles.candidateName}>{candidate.name}</Text>
                <Text style={styles.candidatePosition}>{candidate.position}</Text>

                <View style={styles.candidateInfo}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Experience:</Text>
                    <Text style={styles.infoValue}>{candidate.experience}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Location:</Text>
                    <Text style={styles.infoValue}>{candidate.location}</Text>
                  </View>
                </View>

                <View style={styles.skills}>
                  {candidate.skills.map((skill) => (
                    <View key={skill} style={styles.skillChip}>
                      <Text style={styles.skillText}>{skill}</Text>
                    </View>
                  ))}
                </View>

                {hasAccess && candidate.email ? (
                  <View style={styles.contactInfo}>
                    <Text style={styles.contactText}>{candidate.email}</Text>
                    <Text style={styles.contactText}>{candidate.phone}</Text>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.requestButton}>
                    <Ionicons name="lock-closed" size={16} color="#3b82f6" />
                    <Text style={styles.requestButtonText}>Request Resume</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/home')}>
          <Ionicons name="home" size={24} color="#6b7280" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/jobs')}>
          <Ionicons name="search" size={24} color="#6b7280" />
          <Text style={styles.navText}>Jobs</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/post-job')}
        >
          <Ionicons name="add-circle" size={24} color="#6b7280" />
          <Text style={styles.navText}>Post</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/dashboard')}
        >
          <Ionicons name="person" size={24} color="#6b7280" />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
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
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fef3c7',
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
    padding: 12,
    margin: 16,
    borderRadius: 8,
    gap: 12,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#92400e',
    marginBottom: 4,
  },
  alertText: {
    fontSize: 12,
    color: '#78350f',
  },
  content: {
    flex: 1,
  },
  candidatesGrid: {
    padding: 16,
    gap: 16,
  },
  candidateCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 64,
    height: 64,
    backgroundColor: '#f3f4f6',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  candidateName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  candidatePosition: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
    marginBottom: 16,
  },
  candidateInfo: {
    width: '100%',
    gap: 8,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoLabel: {
    fontSize: 13,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  skills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 16,
    justifyContent: 'center',
  },
  skillChip: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  skillText: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
  },
  contactInfo: {
    width: '100%',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 12,
    gap: 4,
  },
  contactText: {
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
  },
  requestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  requestButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingBottom: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 8,
  },
  navText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
});
