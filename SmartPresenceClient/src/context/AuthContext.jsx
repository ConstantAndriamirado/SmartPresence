import React, { createContext, useState, useEffect } from 'react';
import * as authAPI from '../API/auth';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);

  useEffect(() => {
    const raw = localStorage.getItem('auth');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setUser(parsed.user);
        setAccessToken(parsed.accessToken);
      } catch (e) {}
    }
  }, []);

  const persist = ({ user, accessToken, refreshToken }) => {
    setUser(user);
    setAccessToken(accessToken);
    localStorage.setItem('auth', JSON.stringify({ user, accessToken, refreshToken }));
  };

  const login = async (credentials) => {
    const data = await authAPI.login(credentials);
    persist(data);
    return data;
  };

  const register = async (payload) => {
    const data = await authAPI.register(payload);
    return data;
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('auth');
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
