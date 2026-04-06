import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

// CRITICAL: Use the exact preview URL for OAuth redirect
const APP_URL = 'https://recruit-hospitality.preview.emergentagent.com';

export default function Index() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const hasNavigated = useRef(false);

  useEffect(() => {
    // Only navigate to home if user is logged in AND we haven't navigated yet
    if (!loading && user && !hasNavigated.current) {
      hasNavigated.current = true;
      console.log('User is logged in, navigating to home:', user);
      setTimeout(() => {
        router.replace('/home');
      }, 100);
    }
  }, [user, loading]);

  const handleGoogleLogin = () => {
    // The redirect URL must be the Expo app route (not backend API)
    // After OAuth, Emergent redirects to: APP_URL/auth-callback?session_id=XXX
    const redirectUrl = `${APP_URL}/auth-callback`;
    const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
    
    console.log('OAuth Redirect URL:', redirectUrl);
    console.log('Auth URL:', authUrl);
    
    Linking.openURL(authUrl);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Image
        source={{ uri: 'https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNTl8MHwxfHNlYXJjaHwxfHxob3RlbCUyMGhvc3BpdGFsaXR5fGVufDB8fHx8MTc3NTM2NjIzMXww&ixlib=rb-4.1.0&q=85' }}
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0.8)']}
        style={styles.overlay}
      />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="business" size={60} color="#3b82f6" />
          <Text style={styles.title}>Hospitality Careers</Text>
          <Text style={styles.subtitle}>India's Premier Hospitality Job Portal</Text>
        </View>

        <View style={styles.features}>
          <View style={styles.feature}>
            <Ionicons name="briefcase" size={24} color="#3b82f6" />
            <Text style={styles.featureText}>Find Jobs</Text>
          </View>
          <View style={styles.feature}>
            <Ionicons name="people" size={24} color="#3b82f6" />
            <Text style={styles.featureText}>Hire Talent</Text>
          </View>
          <View style={styles.feature}>
            <Ionicons name="rocket" size={24} color="#3b82f6" />
            <Text style={styles.featureText}>Grow Career</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.googleButton} onPress={handleGoogleLogin}>
          <Ionicons name="logo-google" size={24} color="white" />
          <Text style={styles.googleButtonText}>Continue with Google</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  backgroundImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#93c5fd',
    marginTop: 8,
    textAlign: 'center',
  },
  features: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 40,
  },
  feature: {
    alignItems: 'center',
  },
  featureText: {
    color: 'white',
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
  },
  googleButton: {
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  googleButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  disclaimer: {
    color: '#9ca3af',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
  },
});