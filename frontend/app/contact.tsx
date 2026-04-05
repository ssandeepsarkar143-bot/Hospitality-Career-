import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function Contact() {
  const router = useRouter();

  const handleEmail = () => {
    Linking.openURL('mailto:ssandeepsarkar143@gmail.com');
  };

  const handleWhatsApp = () => {
    Linking.openURL('https://wa.me/message/X2WEKWIPNRGBB1');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contact Us</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.heroSection}>
          <View style={styles.iconContainer}>
            <Ionicons name="chatbubbles" size={48} color="#3b82f6" />
          </View>
          <Text style={styles.title}>Get in Touch</Text>
          <Text style={styles.subtitle}>
            Have questions or need assistance? We're here to help!
          </Text>
        </View>

        <View style={styles.contactCards}>
          <TouchableOpacity style={styles.contactCard} onPress={handleEmail}>
            <View style={styles.cardIcon}>
              <Ionicons name="mail" size={32} color="#3b82f6" />
            </View>
            <Text style={styles.cardTitle}>Email Support</Text>
            <Text style={styles.cardDescription}>
              Drop us an email anytime and we'll get back to you within 24 hours.
            </Text>
            <View style={styles.cardAction}>
              <Text style={styles.cardActionText}>Send Email</Text>
              <Ionicons name="arrow-forward" size={16} color="#3b82f6" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard} onPress={handleWhatsApp}>
            <View style={[styles.cardIcon, styles.cardIconWhatsApp]}>
              <Ionicons name="logo-whatsapp" size={32} color="#16a34a" />
            </View>
            <Text style={styles.cardTitle}>WhatsApp Chat</Text>
            <Text style={styles.cardDescription}>
              Chat with us instantly on WhatsApp for quick support.
            </Text>
            <View style={styles.cardAction}>
              <Text style={[styles.cardActionText, styles.cardActionTextWhatsApp]}>
                Start Chat
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#16a34a" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Business Hours</Text>
          <Text style={styles.infoText}>Monday - Saturday: 9:00 AM - 6:00 PM</Text>
          <Text style={styles.infoText}>Sunday: Closed</Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            We aim to respond to all inquiries within 24 hours
          </Text>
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
  contentContainer: {
    padding: 16,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  iconContainer: {
    width: 96,
    height: 96,
    backgroundColor: '#eff6ff',
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  contactCards: {
    gap: 16,
    marginBottom: 24,
  },
  contactCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardIcon: {
    width: 64,
    height: 64,
    backgroundColor: '#eff6ff',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardIconWhatsApp: {
    backgroundColor: '#dcfce7',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  cardAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardActionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3b82f6',
  },
  cardActionTextWhatsApp: {
    color: '#16a34a',
  },
  infoSection: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  footerText: {
    fontSize: 13,
    color: '#9ca3af',
    textAlign: 'center',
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
