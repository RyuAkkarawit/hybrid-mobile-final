import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('auth');
        if (saved) {
          const { token: t, user: u } = JSON.parse(saved);
          setToken(t);
          setUser(u || null);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signIn = useCallback(async (email, password) => {
    const res = await api.signin({ email, password });
    const data = res?.data || res; // be tolerant to shape
    const t = data?.token || data?.data?.token;
    if (!t) throw new Error('ไม่พบ token จาก /signin');
    setToken(t);
    let profile;
    try {
      const p = await api.profile(t);
      profile = p?.data || null;
    } catch {
      profile = null;
    }
    setUser(profile);
    await AsyncStorage.setItem('auth', JSON.stringify({ token: t, user: profile }));
  }, []);

  const signOut = useCallback(async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.removeItem('auth');
  }, []);

  const value = useMemo(() => ({ token, user, loading, signIn, signOut }), [token, user, loading, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

