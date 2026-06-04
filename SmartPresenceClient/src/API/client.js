import axios from 'axios';
import { API_BASE_URL } from '../config/api.config.js';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // Augmenté à 30 secondes pour les requêtes lentes
});

// Request interceptor: Add token to every request
client.interceptors.request.use(
  (config) => {
    console.log(`[API] Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    const auth = localStorage.getItem('auth');
    if (auth) {
      try {
        const { accessToken } = JSON.parse(auth);
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
      } catch (e) {
        console.error('[API] Error parsing auth token:', e);
      }
    }
    return config;
  },
  (error) => {
    console.error('[API] Request error:', error.message);
    return Promise.reject(error);
  }
);

// Response interceptor: Handle token refresh on 401
client.interceptors.response.use(
  (response) => {
    console.log(`[API] Success: ${response.status}`, response.config.url);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    console.error('[API] Error:', {
      message: error.message,
      status: error.response?.status,
      url: originalRequest?.url,
      timeout: error.code === 'ECONNABORTED',
    });

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const auth = localStorage.getItem('auth');
        if (!auth) {
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const { refreshToken } = JSON.parse(auth);
        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          { refreshToken },
          { timeout: 5000 }
        );

        const { accessToken, refreshToken: newRefreshToken } = response.data.data;
        const authData = JSON.parse(auth);
        const updatedAuth = {
          ...authData,
          accessToken,
          refreshToken: newRefreshToken || refreshToken,
        };

        localStorage.setItem('auth', JSON.stringify(updatedAuth));
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        return client(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('auth');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default client;
