import React from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from './context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth-callback" />
        <Stack.Screen name="home" />
        <Stack.Screen name="jobs" />
        <Stack.Screen name="job-details/[id]" />
        <Stack.Screen name="post-job" />
        <Stack.Screen name="membership" />
        <Stack.Screen name="candidates" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="contact" />
        <Stack.Screen name="about" />
      </Stack>
    </AuthProvider>
  );
}
