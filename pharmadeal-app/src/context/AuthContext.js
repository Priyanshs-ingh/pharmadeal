import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeRole, setActiveRole] = useState('retailer'); // 'retailer' | 'distributor'

  useEffect(() => {
    (async () => {
      await api.init();
      const savedUser = await api.getUser();
      if (savedUser && api.token) {
        setUser(savedUser);
        setToken(api.token);
        setActiveRole(savedUser.role || 'retailer');
      }
      setLoading(false);
    })();
  }, []);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    const { token: t, user: u } = res.data;
    await api.setAuth(t, u);
    setToken(t);
    setUser(u);
    setActiveRole(u.role || 'retailer');
    return u;
  };

  const register = async (data) => {
    const res = await api.register(data);
    return res.data;
  };

  const verifyOtp = async (email, otp, purpose) => {
    const res = await api.verifyOtp(email, otp, purpose);
    if (res.data.token) {
      await api.setAuth(res.data.token, res.data.user);
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    api.clearAuth().catch(() => {});
  };

  const switchRole = (role) => {
    setActiveRole(role);
  };

  return (
    <AuthContext.Provider value={{
      user, token, loading, activeRole,
      login, register, verifyOtp, logout, switchRole,
      isAuthenticated: !!token,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
