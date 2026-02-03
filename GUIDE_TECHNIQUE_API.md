# 🛠️ GUIDE TECHNIQUE - IMPLÉMENTATION DES SERVICES API

## 📚 Table des matières
1. [Architecture API Client](#architecture-api-client)
2. [Services API Détaillés](#services-api-détaillés)
3. [Gestion d'Erreurs](#gestion-derreurs)
4. [Intercepteurs](#intercepteurs)
5. [Hooks Personnalisés](#hooks-personnalisés)
6. [Exemple Complet](#exemple-complet)

---

## 🏗️ ARCHITECTURE API CLIENT

### `src/api/client.js` (AMÉLIORÉ)

```javascript
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const instance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// 📌 Intercepteur: Ajouter token à chaque requête
instance.interceptors.request.use(
  (config) => {
    const auth = localStorage.getItem('auth');
    if (auth) {
      try {
        const { accessToken } = JSON.parse(auth);
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
      } catch (e) {
        // Auth data invalide
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 📌 Intercepteur: Gérer 401 + refresh token
instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Si 401 et pas encore retry
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const auth = localStorage.getItem('auth');
        if (!auth) {
          // Pas de tokens → logout
          localStorage.removeItem('auth');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const { refreshToken } = JSON.parse(auth);
        
        // Appeler refresh endpoint
        const response = await axios.post(`${API_BASE}/api/auth/refresh`, {
          refreshToken
        });

        const { accessToken, refreshToken: newRefreshToken, user } = response.data;

        // Mettre à jour tokens
        localStorage.setItem('auth', JSON.stringify({
          user,
          accessToken,
          refreshToken: newRefreshToken
        }));

        // Mettre à jour header
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        // Retry requête originale
        return instance(originalRequest);
      } catch (refreshError) {
        // Refresh échoué → logout
        localStorage.removeItem('auth');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// 📌 Fonction générique request
async function request(path, options = {}) {
  const { method = 'GET', body, headers = {} } = options;
  
  try {
    const config = {
      method,
      url: path,
      headers
    };
    
    if (body) {
      config.data = body;
    }
    
    const response = await instance.request(config);
    return response.data;
  } catch (error) {
    // Normaliser les erreurs
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    if (error.response?.statusText) {
      throw new Error(error.response.statusText);
    }
    throw new Error(error.message || 'Erreur réseau');
  }
}

export default { request, instance };
```

---

## 🔌 SERVICES API DÉTAILLÉS

### 1. `src/api/auth.js`

```javascript
import client from './client.js';

export const authAPI = {
  // Enregistrement
  register: async (userData) => {
    return client.request('/api/auth/register', {
      method: 'POST',
      body: userData
      // body: { full_name, email, password, role, photo_url? }
    });
  },

  // Connexion
  login: async (credentials) => {
    return client.request('/api/auth/login', {
      method: 'POST',
      body: credentials
      // body: { email, password }
      // response: { accessToken, refreshToken, user }
    });
  },

  // Rafraîchir token (appelé automatiquement)
  refresh: async (refreshToken) => {
    return client.request('/api/auth/refresh', {
      method: 'POST',
      body: { refreshToken }
      // response: { accessToken, refreshToken, user }
    });
  },

  // Déconnexion
  logout: async () => {
    return client.request('/api/auth/logout', {
      method: 'POST'
    });
  }
};

export default authAPI;
```

### 2. `src/api/users.js`

```javascript
import client from './client.js';

export const usersAPI = {
  // Obtenir profil courant
  getMe: async () => {
    return client.request('/api/users/me');
    // response: User { id, full_name, email, role, photo_url, created_at, updated_at }
  },

  // Modifier profil courant
  updateMe: async (updateData) => {
    return client.request('/api/users/me', {
      method: 'PUT',
      body: updateData
      // body: { full_name?, email?, password?, photo_url? }
    });
  },

  // === ADMIN ONLY ===
  // Tous les utilisateurs
  getAll: async () => {
    return client.request('/api/users/all');
    // response: User[]
  },

  // Utilisateur par ID
  getById: async (id) => {
    return client.request(`/api/users/${id}`);
  },

  // Créer utilisateur
  create: async (userData) => {
    return client.request('/api/users/create-user', {
      method: 'POST',
      body: userData
      // body: { full_name, email, password, role, photo_url? }
    });
  },

  // Modifier utilisateur (admin)
  update: async (id, updateData) => {
    return client.request(`/api/users/${id}`, {
      method: 'PUT',
      body: updateData
    });
  },

  // Supprimer utilisateur
  delete: async (id) => {
    return client.request(`/api/users/${id}`, {
      method: 'DELETE'
    });
  }
};

export default usersAPI;
```

### 3. `src/api/courses.js`

```javascript
import client from './client.js';

export const coursesAPI = {
  // Tous les cours
  getAll: async () => {
    return client.request('/api/courses/all');
    // response: Course[]
  },

  // Cours par ID
  getById: async (id) => {
    return client.request(`/api/courses/${id}`);
  },

  // Créer cours (teacher/admin)
  create: async (courseData) => {
    return client.request('/api/courses/create', {
      method: 'POST',
      body: courseData
      // body: { name, code, description?, department_id? }
    });
  },

  // Modifier cours (teacher/admin)
  update: async (id, updateData) => {
    return client.request(`/api/courses/${id}`, {
      method: 'PUT',
      body: updateData
      // body: { name?, code?, description?, department_id? }
    });
  },

  // Supprimer cours (teacher/admin)
  delete: async (id) => {
    return client.request(`/api/courses/${id}`, {
      method: 'DELETE'
    });
  }
};

export default coursesAPI;
```

### 4. `src/api/sessions.js`

```javascript
import client from './client.js';

export const sessionsAPI = {
  // Sessions d'un cours
  getByoCourse: async (courseId) => {
    return client.request(`/api/sessions/course/${courseId}`);
    // response: Session[]
  },

  // Détail session
  getDetails: async (id) => {
    return client.request(`/api/sessions/details/${id}`);
  },

  // Créer session (teacher/admin)
  create: async (sessionData) => {
    return client.request('/api/sessions/create', {
      method: 'POST',
      body: sessionData
      // body: {
      //   course_id,
      //   teacher_id?,
      //   session_date,
      //   start_time,
      //   end_time,
      //   latitude?,
      //   longitude?
      // }
    });
  },

  // Modifier session (teacher/admin)
  update: async (id, updateData) => {
    return client.request(`/api/sessions/edit/${id}`, {
      method: 'PUT',
      body: updateData
      // body: { session_date?, start_time?, end_time?, latitude?, longitude? }
    });
  },

  // Supprimer session (admin)
  delete: async (id) => {
    return client.request(`/api/sessions/delete/${id}`, {
      method: 'DELETE'
    });
  },

  // Obtenir QR payload
  getQRPayload: async (id) => {
    return client.request(`/api/sessions/${id}/qr`);
    // response: { sessionId, qr_code_token }
  },

  // Régénérer QR token
  regenerateQR: async (id) => {
    return client.request(`/api/sessions/${id}/qr/regenerate`, {
      method: 'PATCH'
    });
    // response: { sessionId, qr_code_token }
  }
};

export default sessionsAPI;
```

### 5. `src/api/attendances.js` (⚠️ MULTIPART)

```javascript
import client from './client.js';

export const attendancesAPI = {
  // Marquer présence (MULTIPART for selfie)
  mark: async (attendanceData) => {
    // attendanceData = FormData() {
    //   session_id: number,
    //   qr_code_token?: string,
    //   latitude: number,
    //   longitude: number,
    //   selfie?: File
    // }
    
    const config = {
      method: 'POST',
      url: '/api/attendances/mark',
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      data: attendanceData
    };

    const response = await client.instance.request(config);
    return response.data;
    // response: Attendance { id, session_id, student_id, status, selfie_url, ... }
  },

  // Présences d'une session
  getBySession: async (sessionId) => {
    return client.request(`/api/attendances/session/${sessionId}`);
    // response: Attendance[]
  },

  // Statut rapide d'une session
  getSessionStatus: async (sessionId) => {
    return client.request(`/api/attendances/session/${sessionId}/status`);
    // response: { present, absent, late }
  },

  // Stats détaillées d'une session
  getSessionStats: async (sessionId) => {
    return client.request(`/api/attendances/session/${sessionId}/stats`);
    // response: { present, absent, late, total, presentPercentage, absentPercentage, latePercentage }
  },

  // Historique étudiant
  getStudentHistory: async (studentId) => {
    return client.request(`/api/attendances/student/${studentId}`);
    // response: Attendance[]
  },

  // Présences d'un cours (toutes sessions)
  getByCourse: async (courseId) => {
    return client.request(`/api/attendances/course/${courseId}`);
    // response: Attendance[]
  },

  // Modifier présence (teacher/admin)
  update: async (id, updateData) => {
    return client.request(`/api/attendances/edit/${id}`, {
      method: 'PUT',
      body: updateData
      // body: { status? ('present'|'absent'|'late'), verified? }
    });
  },

  // Supprimer présence (admin)
  delete: async (id) => {
    return client.request(`/api/attendances/delete/${id}`, {
      method: 'DELETE'
    });
  },

  // Télécharger rapport PDF
  downloadPDF: async (sessionId) => {
    const config = {
      method: 'GET',
      url: `/api/attendances/${sessionId}/stats/pdf`,
      responseType: 'blob'
    };

    const response = await client.instance.request(config);
    
    // Créer lien download
    const blob = response.data;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `session-${sessionId}-attendance.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
};

export default attendancesAPI;
```

### 6. `src/api/enrollments.js`

```javascript
import client from './client.js';

export const enrollmentsAPI = {
  // Mes cours (student)
  getMyCourses: async () => {
    return client.request('/api/enrollments/my-courses');
    // response: Course[]
  },

  // === ADMIN ONLY ===
  // Tous les enrollments
  getAll: async () => {
    return client.request('/api/enrollments/all');
    // response: Enrollment[]
  },

  // Enrollment par ID
  getById: async (id) => {
    return client.request(`/api/enrollments/${id}`);
  },

  // Inscrire étudiant
  create: async (enrollmentData) => {
    return client.request('/api/enrollments/create', {
      method: 'POST',
      body: enrollmentData
      // body: { student_id, course_id }
    });
  },

  // Désinscrire étudiant
  delete: async (id) => {
    return client.request(`/api/enrollments/delete/${id}`, {
      method: 'DELETE'
    });
  }
};

export default enrollmentsAPI;
```

### 7. `src/api/departments.js`

```javascript
import client from './client.js';

export const departmentsAPI = {
  // === ADMIN ONLY ===
  // Tous les départements
  getAll: async () => {
    return client.request('/api/departments/all');
    // response: Department[]
  },

  // Département par ID
  getById: async (id) => {
    return client.request(`/api/departments/${id}`);
  },

  // Créer département
  create: async (departmentData) => {
    return client.request('/api/departments/create', {
      method: 'POST',
      body: departmentData
      // body: { name, description? }
    });
  },

  // Modifier département
  update: async (id, updateData) => {
    return client.request(`/api/departments/edit/${id}`, {
      method: 'PUT',
      body: updateData
    });
  },

  // Supprimer département
  delete: async (id) => {
    return client.request(`/api/departments/delete/${id}`, {
      method: 'DELETE'
    });
  }
};

export default departmentsAPI;
```

### 8. `src/api/notifications.js`

```javascript
import client from './client.js';

export const notificationsAPI = {
  // Mes notifications
  getMe: async () => {
    return client.request('/api/notifications/me');
    // response: Notification[]
  },

  // Marquer comme lu
  markAsRead: async (id) => {
    return client.request(`/api/notifications/mark-as-read/${id}`, {
      method: 'PATCH'
    });
  },

  // Supprimer notification
  delete: async (id) => {
    return client.request(`/api/notifications/${id}`, {
      method: 'DELETE'
    });
  },

  // Effacer toutes notifications
  clearAll: async () => {
    return client.request('/api/notifications/clear', {
      method: 'DELETE'
    });
  }
};

export default notificationsAPI;
```

### 9. `src/api/dashboard.js`

```javascript
import client from './client.js';

export const dashboardAPI = {
  // Dashboard admin
  getAdmin: async () => {
    return client.request('/api/dashboard/admin');
    // response: {
    //   totalStudents, totalTeachers, totalCourses, totalDepartments,
    //   totalSessions, totals: { present, absent }, sessionsToday
    // }
  },

  // Dashboard teacher
  getTeacher: async () => {
    return client.request('/api/dashboard/teacher');
    // response: {
    //   totalCourses, totalStudents, attendance: { present, absent }, courses
    // }
  },

  // Dashboard student
  getStudent: async () => {
    return client.request('/api/dashboard/student');
    // response: {
    //   totalCourses, totalSessions, attendance: { present, absent }, myCourses
    // }
  }
};

export default dashboardAPI;
```

### 10. Index d'Export `src/api/index.js`

```javascript
export { default as authAPI } from './auth.js';
export { default as usersAPI } from './users.js';
export { default as coursesAPI } from './courses.js';
export { default as sessionsAPI } from './sessions.js';
export { default as attendancesAPI } from './attendances.js';
export { default as enrollmentsAPI } from './enrollments.js';
export { default as departmentsAPI } from './departments.js';
export { default as notificationsAPI } from './notifications.js';
export { default as dashboardAPI } from './dashboard.js';

// Permettre imports directs:
// import { authAPI, coursesAPI } from '@/api'
// ou
// import authAPI from '@/api/auth'
```

---

## 🚨 GESTION D'ERREURS

### `src/utils/errorHandler.js`

```javascript
export class APIError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
    this.name = 'APIError';
  }
}

export const handleAPIError = (error) => {
  // Axios error
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data || {};
    
    const errorMessage = data.error || data.message || 'Une erreur est survenue';

    switch (status) {
      case 400:
        return {
          type: 'validation',
          message: errorMessage,
          details: data.details
        };
      
      case 401:
        // Sera géré par intercepteur (refresh token)
        return {
          type: 'unauthorized',
          message: 'Session expirée. Veuillez vous reconnecter.'
        };
      
      case 403:
        return {
          type: 'forbidden',
          message: 'Vous n\'avez pas la permission d\'accéder à cette ressource.'
        };
      
      case 404:
        return {
          type: 'not_found',
          message: 'La ressource n\'a pas été trouvée.'
        };
      
      case 409:
        return {
          type: 'conflict',
          message: errorMessage // Ex: user already exists
        };
      
      case 500:
        return {
          type: 'server_error',
          message: 'Erreur serveur. Veuillez réessayer plus tard.'
        };
      
      default:
        return {
          type: 'error',
          message: errorMessage || 'Une erreur inconnue est survenue.'
        };
    }
  }

  // Network error
  if (error.message === 'Network Error') {
    return {
      type: 'network',
      message: 'Erreur réseau. Vérifiez votre connexion Internet.'
    };
  }

  // Timeout
  if (error.code === 'ECONNABORTED') {
    return {
      type: 'timeout',
      message: 'La requête a dépassé le délai imparti. Veuillez réessayer.'
    };
  }

  // Unknown error
  return {
    type: 'unknown',
    message: error.message || 'Une erreur inconnue est survenue.'
  };
};

export const getErrorMessage = (error) => {
  const errorInfo = handleAPIError(error);
  return errorInfo.message;
};
```

---

## 🔄 INTERCEPTEURS

### `src/api/interceptors.js`

```javascript
import client from './client.js';
import { handleAPIError } from '../utils/errorHandler.js';

export const setupInterceptors = () => {
  // Déjà dans client.js mais peut être séparé

  // Request interceptor
  client.instance.interceptors.request.use(
    (config) => {
      // Log pour debug
      console.debug(`[API] ${config.method.toUpperCase()} ${config.url}`);
      
      // Ajouter timestamp
      config.metadata = { startTime: new Date() };
      
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor
  client.instance.interceptors.response.use(
    (response) => {
      // Log succès
      const duration = new Date() - response.config.metadata.startTime;
      console.debug(`[API] ${response.status} ${response.config.url} (${duration}ms)`);
      
      return response;
    },
    (error) => {
      // Log erreur
      const errorInfo = handleAPIError(error);
      console.error('[API Error]', errorInfo);
      
      // Émettre événement custom pour notifications globales
      window.dispatchEvent(
        new CustomEvent('apiError', { detail: errorInfo })
      );
      
      return Promise.reject(error);
    }
  );
};

// Appeler dans App.jsx useEffect
```

---

## 🪝 HOOKS PERSONNALISÉS

### `src/hooks/useAuth.js`

```javascript
import { useContext } from 'react';
import AuthContext from '../context/AuthContext.jsx';

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  
  return context;
};
```

### `src/hooks/useFetch.js`

```javascript
import { useState, useEffect } from 'react';
import { getErrorMessage } from '../utils/errorHandler.js';

export const useFetch = (apiCall, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const result = await apiCall();
        
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, dependencies);

  return { data, loading, error };
};
```

### `src/hooks/useAsync.js`

```javascript
import { useState, useCallback } from 'react';
import { getErrorMessage } from '../utils/errorHandler.js';

export const useAsync = (asyncFunction, immediate = true) => {
  const [status, setStatus] = useState(
    immediate ? 'pending' : 'idle'
  );
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      setStatus('pending');
      setData(null);
      setError(null);
      
      try {
        const response = await asyncFunction(...args);
        setData(response);
        setStatus('success');
        return response;
      } catch (err) {
        setError(getErrorMessage(err));
        setStatus('error');
        throw err;
      }
    },
    [asyncFunction]
  );

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { execute, status, data, error };
};
```

### `src/hooks/useForm.js`

```javascript
import { useState, useCallback } from 'react';

export const useForm = (initialValues, onSubmit) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setValues(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  }, []);

  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setIsSubmitting(true);
      
      try {
        await onSubmit(values);
      } catch (err) {
        setErrors({
          submit: err.message
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, onSubmit]
  );

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues,
    setErrors,
    resetForm
  };
};
```

---

## 📝 EXEMPLE COMPLET

### Composant: `src/pages/student/ScanQR.jsx`

```javascript
import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAsync } from '../../hooks/useAsync.js';
import { attendancesAPI } from '../../api/index.js';
import { getErrorMessage } from '../../utils/errorHandler.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import QRScanner from '../../components/qr/QRScanner.jsx';
import CameraCapture from '../../components/qr/CameraCapture.jsx';

export default function ScanQR() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('qr'); // 'qr' | 'manual' | 'confirm'
  const [scannedData, setScannedData] = useState(null);
  const [selfieFile, setSelfieFile] = useState(null);
  const [geoLocation, setGeoLocation] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  
  const { execute: markAttendance, status: markStatus } = useAsync(
    () => attendancesAPI.mark({}),
    false
  );

  // Demander géolocalisation au chargement
  React.useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGeoLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (err) => {
          console.warn('Geolocation error:', err);
          setError('Géolocalisation indisponible. Vous pouvez continuer sans.');
        }
      );
    }
  }, []);

  const handleQRScanned = (decodedValue) => {
    try {
      const data = JSON.parse(decodedValue);
      setScannedData(data);
      setMode('confirm');
      setError(null);
    } catch {
      setError('QR code invalide. Scannez un QR code valide.');
    }
  };

  const handleSelfieCapture = (file) => {
    setSelfieFile(file);
  };

  const handleSubmit = async () => {
    if (!scannedData) {
      setError('Aucune donnée QR détectée');
      return;
    }

    if (!geoLocation) {
      // Ask user if they want to continue without geolocation
      if (!window.confirm(
        'Géolocalisation non disponible. Continuez sans?'
      )) {
        return;
      }
    }

    try {
      const formData = new FormData();
      formData.append('session_id', scannedData.sessionId);
      formData.append('qr_code_token', scannedData.qr_code_token);
      formData.append('latitude', geoLocation?.latitude || 0);
      formData.append('longitude', geoLocation?.longitude || 0);
      
      if (selfieFile) {
        formData.append('selfie', selfieFile);
      }

      const result = await markAttendance(() => 
        attendancesAPI.mark(formData)
      );

      setSuccess(true);
      setError(null);
      
      // Afficher succès pendant 2 secondes puis rediriger
      setTimeout(() => {
        navigate('/dashboard', {
          state: {
            message: `Présence marquée: ${result.status.toUpperCase()}`
          }
        });
      }, 2000);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-[#0f0f1a] to-[#1a1a2e]">
        <div className="text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-white mb-2">Présence Marquée</h2>
          <p className="text-slate-300">Redirection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#141428] to-[#0d0d16] p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Scanner QR Code</h1>
          <p className="text-slate-400">Scannez le QR code de votre session</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {/* Mode QR Scanner */}
        {mode === 'qr' && !markStatus && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
            <QRScanner onScanned={handleQRScanned} />
            
            <div className="mt-6 pt-6 border-t border-white/10">
              <button
                onClick={() => setMode('manual')}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
              >
                Ou entrer manuellement
              </button>
            </div>
          </div>
        )}

        {/* Mode Confirmation */}
        {mode === 'confirm' && scannedData && (
          <div className="space-y-6">
            {/* Session Info */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
              <h3 className="text-lg font-semibold text-white mb-4">
                Confirmer les informations
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-slate-400 text-sm">Session ID</p>
                  <p className="text-white font-mono">{scannedData.sessionId}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Géolocalisation</p>
                  <p className="text-white">
                    {geoLocation
                      ? `${geoLocation.latitude.toFixed(4)}, ${geoLocation.longitude.toFixed(4)}`
                      : 'Indisponible'}
                  </p>
                </div>
              </div>
            </div>

            {/* Selfie Capture */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
              <h3 className="text-lg font-semibold text-white mb-4">
                Selfie (Optionnel)
              </h3>
              <CameraCapture
                onCapture={handleSelfieCapture}
                captured={!!selfieFile}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setScannedData(null);
                  setSelfieFile(null);
                  setMode('qr');
                }}
                className="flex-1 py-3 border border-slate-600 text-white rounded-lg hover:bg-white/10 transition"
              >
                Retour
              </button>
              <button
                onClick={handleSubmit}
                disabled={markStatus === 'pending'}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg transition"
              >
                {markStatus === 'pending' ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader size="sm" />
                    Envoi...
                  </span>
                ) : (
                  'Valider Présence'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## 🎯 RÉSUMÉ UTILISATION

```javascript
// Import dans un composant
import { authAPI, coursesAPI, attendancesAPI } from '@/api';
import { useFetch, useAsync, useForm } from '@/hooks';
import { useAuth } from '@/hooks/useAuth';

// Utiliser hook fetch pour GET simple
const { data: courses, loading, error } = useFetch(
  () => coursesAPI.getAll(),
  []
);

// Utiliser hook async pour actions
const { execute: submitForm, status } = useAsync(
  (formData) => coursesAPI.create(formData),
  false // Ne pas exécuter immédiatement
);

// Utiliser hook form
const { values, handleChange, handleSubmit } = useForm(
  { name: '', code: '' },
  async (formData) => {
    await submitForm(formData);
  }
);
```

Voilà! Architecture robuste et scalable prête pour implémentation. 🚀
