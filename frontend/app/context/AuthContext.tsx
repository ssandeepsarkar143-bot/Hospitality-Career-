import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface User {
  user_id: string;
  email: string;
  name: string;
  picture?: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (sessionId: string) => Promise<void>;
  logout: () => Promise<void>;
  sessionToken: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('session_token');
      if (token) {
        setSessionToken(token);
        const response = await axios.get(`${BACKEND_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(response.data);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      await AsyncStorage.removeItem('session_token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (sessionId: string) => {
    try {
      console.log('🔐 AuthContext - Login START');
      console.log('Session ID:', sessionId);
      console.log('Backend URL:', BACKEND_URL);
      
      const response = await axios.post(`${BACKEND_URL}/api/auth/session`, {}, {
        headers: { 'X-Session-ID': sessionId }
      });
      
      console.log('✅ Backend response received:', response.data);
      
      const { user: userData, session_token } = response.data;
      
      if (!session_token) {
        throw new Error('No session_token in response');
      }
      
      console.log('💾 Storing session token in AsyncStorage...');
      await AsyncStorage.setItem('session_token', session_token);
      
      // Verify storage immediately
      const verified = await AsyncStorage.getItem('session_token');
      console.log('✅ Token storage verified:', verified === session_token);
      
      // Update context state
      setSessionToken(session_token);
      setUser(userData);
      
      console.log('🎉 AuthContext - Login complete! User:', userData.email);
    } catch (error: any) {
      console.error('❌ AuthContext - Login failed:', error.message);
      console.error('Error response:', error.response?.data);
      // Clear any partial state
      await AsyncStorage.removeItem('session_token');
      setSessionToken(null);
      setUser(null);
      throw error;
    }
  };

  const logout = async () => {
    try {
      if (sessionToken) {
        await axios.post(`${BACKEND_URL}/api/auth/logout`, {}, {
          headers: { Authorization: `Bearer ${sessionToken}` }
        });
      }
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      await AsyncStorage.removeItem('session_token');
      setSessionToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, sessionToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}