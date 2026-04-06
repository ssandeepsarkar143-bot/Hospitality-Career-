import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from './context/AuthContext';

export default function AuthCallback() {
  const router = useRouter();
  const { login } = useAuth();
  const params = useLocalSearchParams();
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Prevent double execution in React StrictMode
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      // Extract session_id from URL fragment (hash)
      // In Expo, this comes as a query param
      const sessionId = params.session_id as string;
      
      if (!sessionId) {
        console.error('No session_id found');
        // Delay navigation to ensure layout is mounted
        setTimeout(() => {
          router.replace('/');
        }, 100);
        return;
      }

      // Exchange session_id for user data
      await login(sessionId);
      
      // Navigate to home with delay to ensure layout is ready
      setTimeout(() => {
        router.replace('/home');
      }, 100);
    } catch (error) {
      console.error('Auth callback error:', error);
      // Delay navigation to ensure layout is mounted
      setTimeout(() => {
        router.replace('/');
      }, 100);
    }
  };

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#3b82f6" />
      <Text style={styles.text}>Completing sign in...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  text: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});