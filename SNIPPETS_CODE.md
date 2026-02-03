# 🔧 SNIPPETS DE CODE PRÊT-À-UTILISER

## 1️⃣ CONFIGURATION INITIALE

### `.env.local` (Variables d'environnement)

```bash
VITE_API_URL=http://localhost:4000
VITE_APP_NAME=Smart Presence
```

### `vite.config.js` (Optimisé)

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    }
  }
})
```

### `package.json` (Dépendances)

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0",
    "tailwindcss": "^3.3.0",
    "qrcode.react": "^1.0.1",
    "jsqr": "^1.4.0",
    "recharts": "^2.10.3"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.8"
  }
}
```

---

## 2️⃣ API CLIENT AMÉLIORÉ

### `src/api/client.js`

```javascript
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000'

const instance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

// Intercepteur request
instance.interceptors.request.use(
  (config) => {
    const auth = localStorage.getItem('auth')
    if (auth) {
      try {
        const { accessToken } = JSON.parse(auth)
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`
        }
      } catch (e) {}
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Intercepteur response (token refresh)
instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const auth = localStorage.getItem('auth')
        if (!auth) {
          localStorage.removeItem('auth')
          window.location.href = '/login'
          return Promise.reject(error)
        }

        const { refreshToken } = JSON.parse(auth)
        const response = await axios.post(`${API_BASE}/api/auth/refresh`, {
          refreshToken
        })

        const { accessToken, refreshToken: newRefreshToken, user } = response.data

        localStorage.setItem('auth', JSON.stringify({
          user,
          accessToken,
          refreshToken: newRefreshToken
        }))

        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return instance(originalRequest)
      } catch (refreshError) {
        localStorage.removeItem('auth')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

async function request(path, options = {}) {
  const { method = 'GET', body, headers = {} } = options

  try {
    const config = {
      method,
      url: path,
      headers
    }

    if (body) {
      config.data = body
    }

    const response = await instance.request(config)
    return response.data
  } catch (error) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error)
    }
    throw new Error(error.message || 'Erreur réseau')
  }
}

export default { request, instance }
```

---

## 3️⃣ CONTEXT AUTH AMÉLIORÉ

### `src/context/AuthContext.jsx`

```javascript
import React, { createContext, useState, useEffect } from 'react'
import * as authAPI from '../API/auth'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [accessToken, setAccessToken] = useState(null)
  const [loading, setLoading] = useState(true)

  // Charger auth au démarrage
  useEffect(() => {
    const raw = localStorage.getItem('auth')
    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        setUser(parsed.user)
        setAccessToken(parsed.accessToken)
      } catch (e) {
        localStorage.removeItem('auth')
      }
    }
    setLoading(false)
  }, [])

  const persist = ({ user, accessToken, refreshToken }) => {
    setUser(user)
    setAccessToken(accessToken)
    localStorage.setItem('auth', JSON.stringify({
      user,
      accessToken,
      refreshToken
    }))
  }

  const login = async (credentials) => {
    const data = await authAPI.login(credentials)
    persist(data)
    return data
  }

  const register = async (payload) => {
    return await authAPI.register(payload)
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (e) {
      // Continue even if logout fails
    }
    setUser(null)
    setAccessToken(null)
    localStorage.removeItem('auth')
  }

  const value = {
    user,
    accessToken,
    login,
    register,
    logout,
    isAuthenticated: !!user && !!accessToken,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export default AuthContext
```

---

## 4️⃣ HOOKS ESSENTIELS

### `src/hooks/useAuth.js`

```javascript
import { useContext } from 'react'
import AuthContext from '../context/AuthContext'

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
```

### `src/hooks/useFetch.js`

```javascript
import { useState, useEffect } from 'react'

export const useFetch = (apiCall, dependencies = []) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let isMounted = true

    const fetchData = async () => {
      try {
        setLoading(true)
        const result = await apiCall()
        if (isMounted) {
          setData(result)
          setError(null)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchData()

    return () => {
      isMounted = false
    }
  }, dependencies)

  return { data, loading, error }
}
```

### `src/hooks/useAsync.js`

```javascript
import { useState, useCallback, useEffect } from 'react'

export const useAsync = (asyncFunction, immediate = true) => {
  const [status, setStatus] = useState(immediate ? 'pending' : 'idle')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const execute = useCallback(
    async (...args) => {
      setStatus('pending')
      setData(null)
      setError(null)

      try {
        const response = await asyncFunction(...args)
        setData(response)
        setStatus('success')
        return response
      } catch (err) {
        setError(err.message)
        setStatus('error')
        throw err
      }
    },
    [asyncFunction]
  )

  useEffect(() => {
    if (immediate) {
      execute()
    }
  }, [execute, immediate])

  return { execute, status, data, error }
}
```

---

## 5️⃣ ROUTES PROTÉGÉES

### `src/components/auth/ProtectedRoute.jsx`

```javascript
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Loader from '../common/Loader'

export default function ProtectedRoute({ children }) {
  const { user, accessToken, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-[#0f0f1a] to-[#1a1a2e]">
        <Loader />
      </div>
    )
  }

  if (!user || !accessToken) {
    return <Navigate to="/login" replace />
  }

  return children
}
```

### `src/components/auth/RoleRoute.jsx`

```javascript
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function RoleRoute({ children, requiredRole }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
```

---

## 6️⃣ COMPOSANTS COMMUNS

### `src/components/common/Loader.jsx`

```javascript
export default function Loader({ size = 'md' }) {
  const sizeClass = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  }[size]

  return (
    <div className={`${sizeClass} border-2 border-indigo-600 border-t-transparent rounded-full animate-spin`} />
  )
}
```

### `src/components/common/Card.jsx`

```javascript
export default function Card({ children, className = '' }) {
  return (
    <div className={`bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 ${className}`}>
      {children}
    </div>
  )
}
```

### `src/components/common/Button.jsx`

```javascript
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  ...props
}) {
  const baseClass = 'font-medium rounded-lg transition-all disabled:opacity-50'

  const variants = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    secondary: 'bg-white/10 hover:bg-white/20 text-white border border-white/20',
    danger: 'bg-red-600 hover:bg-red-700 text-white'
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  }

  return (
    <button
      className={`${baseClass} ${variants[variant]} ${sizes[size]}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}
```

### `src/components/common/ErrorState.jsx`

```javascript
export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div className="text-6xl mb-4">⚠️</div>
      <h3 className="text-xl font-semibold text-white mb-2">Erreur</h3>
      <p className="text-slate-300 mb-6">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
        >
          Réessayer
        </button>
      )}
    </div>
  )
}
```

### `src/components/common/EmptyState.jsx`

```javascript
export default function EmptyState({ message, icon = '📭' }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="text-6xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-white">{message}</h3>
    </div>
  )
}
```

---

## 7️⃣ STYLES CSS ESSENTIELS

### `src/styles/animations.css`

```css
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-out;
}

.animate-slideInLeft {
  animation: slideInLeft 0.3s ease-out;
}

/* Glassmorphism */
.glass {
  @apply bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl;
}

/* Dark text on light bg */
.dark\:text-white {
  color: white;
}

/* Gradient text */
.gradient-text {
  @apply bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent;
}
```

---

## 8️⃣ LAYOUT PRINCIPAL

### `src/components/layout/MainLayout.jsx`

```javascript
import { useAuth } from '../../hooks/useAuth'
import Header from './Header'
import Sidebar from './Sidebar'

export default function MainLayout({ children }) {
  const { user } = useAuth()

  if (!user) {
    return children
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-[#0f0f1a] via-[#141428] to-[#0d0d16]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
```

### `src/components/layout/Header.jsx`

```javascript
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Header() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 px-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold gradient-text">Smart Presence</h1>
        
        <div className="flex items-center gap-4">
          <span className="text-slate-300">{user?.full_name}</span>
          <span className="px-3 py-1 bg-indigo-600/30 text-indigo-300 rounded-lg text-sm capitalize">
            {user?.role}
          </span>
          
          <button
            onClick={() => navigate('/profile')}
            className="p-2 hover:bg-white/10 rounded-lg transition"
          >
            👤
          </button>
          
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}
```

---

## 9️⃣ ROUTES COMPLÈTES

### `src/routes/AppRoutes.jsx`

```javascript
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import RoleRoute from '../components/auth/RoleRoute'

// Pages
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import Profile from '../pages/common/Profile'
import Notifications from '../pages/common/Notifications'

// Student
import StudentDashboard from '../pages/student/StudentDashboard'
import MyCourses from '../pages/student/MyCourses'
import ScanQR from '../pages/student/ScanQR'
import MyAttendance from '../pages/student/MyAttendance'

// Teacher
import TeacherDashboard from '../pages/teacher/TeacherDashboard'

// Admin
import AdminDashboard from '../pages/admin/AdminDashboard'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />

      {/* Student Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <RoleRoute requiredRole="student">
              <StudentDashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-courses"
        element={
          <ProtectedRoute>
            <RoleRoute requiredRole="student">
              <MyCourses />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/scan-qr"
        element={
          <ProtectedRoute>
            <RoleRoute requiredRole="student">
              <ScanQR />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-attendance"
        element={
          <ProtectedRoute>
            <RoleRoute requiredRole="student">
              <MyAttendance />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      {/* Teacher Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <RoleRoute requiredRole="teacher">
              <TeacherDashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute>
            <RoleRoute requiredRole="admin">
              <AdminDashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
```

---

## 🔟 APP.JSX PRINCIPAL

### `src/App.jsx`

```javascript
import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import MainLayout from './components/layout/MainLayout'
import AppRoutes from './routes/AppRoutes'
import './App.css'

function App() {
  useEffect(() => {
    // Setup API interceptors if needed
    // setupInterceptors()
  }, [])

  return (
    <BrowserRouter>
      <AuthProvider>
        <MainLayout>
          <AppRoutes />
        </MainLayout>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
```

---

## ✨ CONSTANTS & UTILS

### `src/utils/constants.js`

```javascript
export const ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student'
}

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrateur',
  [ROLES.TEACHER]: 'Enseignant',
  [ROLES.STUDENT]: 'Étudiant'
}

export const ATTENDANCE_STATUS = {
  PRESENT: 'present',
  ABSENT: 'absent',
  LATE: 'late'
}

export const STATUS_LABELS = {
  [ATTENDANCE_STATUS.PRESENT]: 'Présent',
  [ATTENDANCE_STATUS.ABSENT]: 'Absent',
  [ATTENDANCE_STATUS.LATE]: 'Retard'
}

export const STATUS_COLORS = {
  [ATTENDANCE_STATUS.PRESENT]: 'text-green-400 bg-green-500/20',
  [ATTENDANCE_STATUS.ABSENT]: 'text-red-400 bg-red-500/20',
  [ATTENDANCE_STATUS.LATE]: 'text-yellow-400 bg-yellow-500/20'
}

export const SESSION_STATUS = {
  UPCOMING: 'upcoming',
  ONGOING: 'ongoing',
  PAST: 'past'
}
```

### `src/utils/permissions.js`

```javascript
export const canCreateCourse = (role) => {
  return ['teacher', 'admin'].includes(role)
}

export const canCreateSession = (role) => {
  return ['teacher', 'admin'].includes(role)
}

export const canViewAllUsers = (role) => {
  return role === 'admin'
}

export const canManageDepartments = (role) => {
  return role === 'admin'
}

export const canScanQR = (role) => {
  return role === 'student'
}

export const canViewAttendance = (role) => {
  return ['teacher', 'admin'].includes(role)
}
```

---

## 🎯 COMMANDES UTILES

```bash
# Installation
npm install
npm install axios react-router-dom tailwindcss qrcode.react jsqr recharts

# Développement
npm run dev

# Build
npm run build

# Preview
npm run preview
```

---

C'est tout ce qu'il faut pour démarrer! 🚀

Chaque snippet peut être copié directement dans le fichier correspondant.
