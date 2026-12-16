import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/endpoints';
import { subscribeColdStart } from '../api/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isWakingServer, setIsWakingServer] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeColdStart(setIsWakingServer);
    return unsubscribe;
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('trail_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const data = await authApi.me();
      setUser(data.user);
      return data.user;
    } catch {
      localStorage.removeItem('trail_token');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    localStorage.setItem('trail_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await authApi.register({ name, email, password });
    localStorage.setItem('trail_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Stateless JWT logout proceeds locally even if offline
    }
    localStorage.removeItem('trail_token');
    setUser(null);
  };

  const updateUserStreak = useCallback((streak) => {
    if (!streak) return;
    setUser((prev) =>
      prev
        ? {
            ...prev,
            streakCount: streak.streakCount ?? prev.streakCount,
            lastActiveDate: streak.lastActiveDate ?? prev.lastActiveDate,
          }
        : prev
    );
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isWakingServer,
        login,
        register,
        logout,
        refreshUser,
        updateUserStreak,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
