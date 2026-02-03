import { createContext, useState, useEffect, useCallback } from 'react';
import { authAPI, getErrorMessage } from '../api/index';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load auth from localStorage on mount
  // persist helper
  const persist = (userData, token, refreshToken) => {
    setUser(userData);
    setAccessToken(token);
    localStorage.setItem(
      'auth',
      JSON.stringify({
        user: userData,
        accessToken: token,
        refreshToken,
      })
    );
  };

  const refreshAccessToken = useCallback(async (refreshToken, existingUser = null) => {
    try {
      const data = await authAPI.refresh(refreshToken);
      // prefer provided existingUser, otherwise read from localStorage to avoid depending on `user` state
      const currentUser = existingUser || JSON.parse(localStorage.getItem('auth'))?.user || null;
      persist(currentUser, data.accessToken, data.refreshToken || refreshToken);
      return true;
    } catch (err) {
      console.error('Erreur lors du rafraîchissement du token:', err);
      // clear stored auth on failure
      localStorage.removeItem('auth');
      setUser(null);
      setAccessToken(null);
      return false;
    }
  }, []);

  // Load auth from localStorage on mount
  useEffect(() => {
    const auth = localStorage.getItem('auth');
    if (auth) {
      try {
        const parsed = JSON.parse(auth);
        const { user: savedUser, accessToken: savedToken, refreshToken } = parsed;
        setUser(savedUser);
        setAccessToken(savedToken);
        if (!savedToken && refreshToken) {
          // Try to refresh token using saved user from localStorage
          refreshAccessToken(refreshToken, savedUser);
        }
      } catch (err) {
        console.error('Erreur lors du chargement de l\'authentification:', err);
        localStorage.removeItem('auth');
      }
    }
    setLoading(false);
  }, [refreshAccessToken]);

  const register = async (full_name, email, password, role) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authAPI.register(full_name, email, password, role);
      // Don't auto-login after register
      return data;
    } catch (err) {
      const errorMsg = getErrorMessage(err) || 'L\'inscription a échoué';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authAPI.login(email, password);
      if (!data || !data.user) {
        throw new Error('Réponse serveur invalide');
      }
      persist(data.user, data.accessToken, data.refreshToken);
      return data;
    } catch (err) {
      const errorMsg = getErrorMessage(err) || 'La connexion a échoué';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      // Récupérer le refresh token du localStorage
      const auth = localStorage.getItem('auth');
      const refreshToken = auth ? JSON.parse(auth).refreshToken : null;
      
      // Appeler la déconnexion avec le refresh token
      await authAPI.logout(refreshToken);
    } catch (err) {
      console.error('Erreur lors de la déconnexion:', err);
    } finally {
      setUser(null);
      setAccessToken(null);
      localStorage.removeItem('auth');
      setLoading(false);
    }
  };

  const updateProfile = (updatedUser) => {
    setUser(updatedUser);
    const auth = localStorage.getItem('auth');
    if (auth) {
      const parsed = JSON.parse(auth);
      persist(updatedUser, parsed.accessToken, parsed.refreshToken);
    }
  };

  const value = {
    user,
    accessToken,
    loading,
    error,
    register,
    login,
    logout,
    isAuthenticated: !!user && !!accessToken,
    updateProfile,
    refreshAccessToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
