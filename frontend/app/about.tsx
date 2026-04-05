import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function About() {
  const router = useRouter();

  const roles = [
    'F&B Service Associate',
    'Steward',
    'Captain',
    'Housekeeping',
    'Front Office',
    'Kitchen Staff',
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About Us</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1758526348403-b729c700d675?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAxODF8MHwxfHNlYXJjaHwyfHxwcm9mZXNzaW9uYWwlMjBzdGFmZnxlbnwwfHx8fDE3NzUzNjYyMzZ8MA&ixlib=rb-4.1.0&q=85',
            }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay}>
            <Ionicons name="business" size={48} color="white" />
            <Text style={styles.heroTitle}>Hospitality Careers</Text>
            <Text style={styles.heroSubtitle}>
              Connecting talent with top opportunities
            </Text>
          </View>
        </View>

        <View style={styles.contentSection}>
          {/* Mission */}
          <View style={styles.section}>
            <View style={styles.sectionIcon}>
              <Ionicons name="rocket" size={28} color="#3b82f6" />
            </View>
            <Text style={styles.sectionTitle}>Our Mission</Text>
            <Text style={styles.sectionText}>
              "To simplify hospitality hiring and create better career opportunities
              for job seekers while providing businesses with exceptional talent."
            </Text>
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={styles.paragraphTitle}>Who We Are</Text>
            <Text style={styles.paragraph}>
              <Text style={styles.bold}>Hospitality Careers</Text> is a specialized
              platform created to connect job seekers with premium hospitality industry
              opportunities across India. We bridge the gap between talented
              professionals and leading establishments.
            </Text>
          </View>

          {/* Features */}
          <View style={styles.featuresGrid}>
            <View style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Ionicons name="person" size={32} color="#3b82f6" />
              </View>
              <Text style={styles.featureTitle}>For Candidates</Text>
              <Text style={styles.featureText}>
                Easily apply for roles in hotels, restaurants, cafes, and various
                hospitality businesses.
              </Text>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Ionicons name="people" size={32} color="#3b82f6" />
              </View>
              <Text style={styles.featureTitle}>For Employers</Text>
              <Text style={styles.featureText}>
                Discover skilled candidates for crucial roles and build your dream team.
              </Text>
            </View>
          </View>

          {/* Roles */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Roles We Cover</Text>
            <View style={styles.rolesGrid}>
              {roles.map((role) => (
                <View key={role} style={styles.roleChip}>
                  <Ionicons name="checkmark-circle" size={16} color="#3b82f6" />
                  <Text style={styles.roleText}>{role}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Coverage */}
          <View style={styles.coverageSection}>
            <Ionicons name="location" size={24} color="#3b82f6" />
            <Text style={styles.coverageText}>Serving locations across India</Text>
          </View>
        </View>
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
    backgroundColor: '#3b82f6',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    flex: 1,
  },
  heroSection: {
    position: 'relative',
    height: 220,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(59, 130, 246, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 12,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#dbeafe',
    marginTop: 8,
  },
  contentSection: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionIcon: {
    width: 56,
    height: 56,
    backgroundColor: '#eff6ff',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 15,
    color: '#1e40af',
    lineHeight: 22,
    fontStyle: 'italic',
    backgroundColor: '#eff6ff',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  paragraphTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
  },
  bold: {
    fontWeight: 'bold',
    color: '#111827',
  },
  featuresGrid: {
    gap: 12,
    marginBottom: 24,
  },
  featureCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  featureIcon: {
    width: 64,
    height: 64,
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  rolesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  roleText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  coverageSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    marginVertical: 24,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  coverageText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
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
