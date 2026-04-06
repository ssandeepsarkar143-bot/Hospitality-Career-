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

    // Small delay to ensure component is mounted
    setTimeout(() => {
      handleCallback();
    }, 200);
  }, []);

  const handleCallback = async () => {
    try {
      console.log('Auth Callback - Params:', params);
      
      // Extract session_id from URL
      const sessionId = params.session_id as string;
      
      if (!sessionId) {
        console.error('No session_id found in callback URL');
        console.log('Available params:', Object.keys(params));
        // Delay navigation to ensure layout is mounted
        setTimeout(() => {
          router.replace('/');
        }, 100);
        return;
      }

      console.log('Session ID received:', sessionId);
      console.log('Calling login with session_id...');
      
      // Exchange session_id for user data
      await login(sessionId);
      
      console.log('Login successful, navigating to home...');
      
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