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
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './context/AuthContext';
import axios from 'axios';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Job {
  job_id: string;
  title: string;
  hotel_name: string;
  location: string;
  department: string;
  experience: string;
  salary: string;
  job_type: string;
  description?: string;
  posted_at: string;
}

export default function Jobs() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState((params.search as string) || '');
  const [locationQuery, setLocationQuery] = useState((params.location as string) || '');
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(
    (params.department as string) || null
  );
  const [selectedExperience, setSelectedExperience] = useState<string | null>(null);

  useEffect(() => {
    fetchJobs();
  }, [selectedDepartment, selectedExperience]);

  const fetchJobs = async () => {
    try {
      let url = `${BACKEND_URL}/api/jobs?`;
      if (selectedDepartment) url += `department=${selectedDepartment}&`;
      if (selectedExperience) url += `experience=${selectedExperience}&`;
      if (searchQuery) url += `search=${searchQuery}&`;
      if (locationQuery) url += `location=${locationQuery}&`;

      const response = await axios.get(url);
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const departments = ['F&B Service', 'Kitchen', 'Housekeeping', 'Front Office'];
  const experiences = ['Fresher', '1-3 Years', '3-5 Years', '5+ Years'];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find Jobs</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Search */}
      <View style={styles.searchSection}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#9ca3af" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search jobs..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={fetchJobs}>
          <Ionicons name="search" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filtersContent}
      >
        <Text style={styles.filterLabel}>Department:</Text>
        {departments.map((dept) => (
          <TouchableOpacity
            key={dept}
            style={[
              styles.filterChip,
              selectedDepartment === dept && styles.filterChipActive,
            ]}
            onPress={() =>
              setSelectedDepartment(selectedDepartment === dept ? null : dept)
            }
          >
            <Text
              style={[
                styles.filterChipText,
                selectedDepartment === dept && styles.filterChipTextActive,
              ]}
            >
              {dept}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filtersContent}
      >
        <Text style={styles.filterLabel}>Experience:</Text>
        {experiences.map((exp) => (
          <TouchableOpacity
            key={exp}
            style={[
              styles.filterChip,
              selectedExperience === exp && styles.filterChipActive,
            ]}
            onPress={() =>
              setSelectedExperience(selectedExperience === exp ? null : exp)
            }
          >
            <Text
              style={[
                styles.filterChipText,
                selectedExperience === exp && styles.filterChipTextActive,
              ]}
            >
              {exp}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results Count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsText}>
          {loading ? 'Loading...' : `${jobs.length} jobs found`}
        </Text>
        {(selectedDepartment || selectedExperience) && (
          <TouchableOpacity
            onPress={() => {
              setSelectedDepartment(null);
              setSelectedExperience(null);
            }}
          >
            <Text style={styles.clearFilters}>Clear Filters</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Jobs List */}
      <ScrollView style={styles.jobsList}>
        {loading ? (
          <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 40 }} />
        ) : jobs.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="briefcase-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>No jobs found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
          </View>
        ) : (
          jobs.map((job) => (
            <TouchableOpacity
              key={job.job_id}
              style={styles.jobCard}
              onPress={() => router.push(`/job-details/${job.job_id}`)}
            >
              <View style={styles.jobCardHeader}>
                <View>
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <Text style={styles.jobHotel}>{job.hotel_name}</Text>
                </View>
                <View style={styles.departmentBadge}>
                  <Text style={styles.departmentText}>{job.department}</Text>
                </View>
              </View>

              <View style={styles.jobInfo}>
                <View style={styles.jobInfoItem}>
                  <Ionicons name="location" size={16} color="#6b7280" />
                  <Text style={styles.jobInfoText}>{job.location}</Text>
                </View>
                <View style={styles.jobInfoItem}>
                  <Ionicons name="briefcase" size={16} color="#6b7280" />
                  <Text style={styles.jobInfoText}>{job.experience}</Text>
                </View>
              </View>

              <View style={styles.jobFooter}>
                <Text style={styles.jobSalary}>{job.salary}</Text>
                <TouchableOpacity style={styles.applyButton}>
                  <Text style={styles.applyButtonText}>View Details</Text>
                  <Ionicons name="arrow-forward" size={16} color="#1e40af" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/home')}>
          <Ionicons name="home" size={24} color="#6b7280" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="search" size={24} color="#3b82f6" />
          <Text style={[styles.navText, styles.navTextActive]}>Jobs</Text>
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
  searchSection: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
    gap: 8,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#111827',
  },
  searchButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtersScroll: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filtersContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    alignItems: 'center',
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  filterChipText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: 'white',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
  },
  resultsText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  clearFilters: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '600',
  },
  jobsList: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
  },
  jobCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  jobCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  jobHotel: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
  },
  departmentBadge: {
    backgroundColor: '#dbeafe',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    height: 24,
  },
  departmentText: {
    color: '#1e40af',
    fontSize: 11,
    fontWeight: '600',
  },
  jobInfo: {
    gap: 8,
    marginBottom: 12,
  },
  jobInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  jobInfoText: {
    fontSize: 13,
    color: '#6b7280',
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  jobSalary: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#059669',
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  applyButtonText: {
    color: '#1e40af',
    fontSize: 13,
    fontWeight: '600',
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
  navTextActive: {
    color: '#3b82f6',
    fontWeight: '600',
  },
});
