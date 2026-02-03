import axios from 'axios';
import { API_BASE_URL } from '../config/api.config.js';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor: Add token to every request
client.interceptors.request.use(
  (config) => {
    const auth = localStorage.getItem('auth');
    if (auth) {
      const { accessToken } = JSON.parse(auth);
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle token refresh on 401
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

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
