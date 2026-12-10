import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem('docvault_user');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('docvault_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('docvault_token')));
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const persistSession = (newToken, newUser) => {
    localStorage.setItem('docvault_token', newToken);
    localStorage.setItem('docvault_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const clearSession = () => {
    localStorage.removeItem('docvault_token');
    localStorage.removeItem('docvault_user');
    setToken(null);
    setUser(null);
    setUnreadNotifications(0);
  };

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem('docvault_token')) {
      setLoading(false);
      return;
    }
    try {
      const [profileRes, notifRes] = await Promise.all([
        apiClient.get('/auth/profile'),
        apiClient.get('/notifications'),
      ]);
      setUser(profileRes.data.user);
      localStorage.setItem('docvault_user', JSON.stringify(profileRes.data.user));
      setUnreadNotifications(notifRes.data.unreadCount || 0);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    if (!localStorage.getItem('docvault_token')) return;
    try {
      const res = await apiClient.get('/notifications');
      setUnreadNotifications(res.data.unreadCount || 0);
    } catch {
      // Ignore background count refresh errors
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const register = async (payload) => {
    const res = await apiClient.post('/auth/register', payload);
    persistSession(res.data.token, res.data.user);
    return res.data;
  };

  const login = async (payload) => {
    const res = await apiClient.post('/auth/login', payload);
    persistSession(res.data.token, res.data.user);
    await refreshUnreadCount();
    return res.data;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        unreadNotifications,
        setUnreadNotifications,
        refreshUnreadCount,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
