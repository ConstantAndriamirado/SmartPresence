import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute, RoleRoute } from '../components/auth';

// Auth pages
import Login from '../pages/Login';
import ChangePassword from '../pages/ChangePassword';

// Common pages
import Dashboard from '../pages/Dashboard';
import Profile from '../pages/common/Profile';
import Notifications from '../pages/common/Notifications';
import NetworkDiagnostics from '../pages/shared/NetworkDiagnostics';

// Student pages
import StudentDashboard from '../pages/student/StudentDashboard';
import MyCourses from '../pages/student/MyCourses';
import ScanQR from '../pages/student/ScanQR';
import MyAttendance from '../pages/student/MyAttendance';

// Teacher pages
import TeacherDashboard from '../pages/teacher/TeacherDashboard';
import TeacherCourses from '../pages/teacher/TeacherCourses';
import TeacherCourseSessions from '../pages/teacher/TeacherCourseSessions';
import CreateSession from '../pages/teacher/CreateSession';
import SessionDetail from '../pages/teacher/SessionDetail';
import SessionQR from '../pages/teacher/SessionQR';
import SessionAttendances from '../pages/teacher/SessionAttendances';
import TeacherSessions from '../pages/teacher/TeacherSessions';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminCourses from '../pages/admin/AdminCourses';
import AdminEnrollments from '../pages/admin/AdminEnrollments';
import AdminDepartments from '../pages/admin/AdminDepartments';
import AdminSessions from '../pages/admin/AdminSessions';
import AdminNotifications from '../pages/admin/AdminNotifications';
import AdminClassrooms from '../pages/admin/AdminClassrooms';
import AdminGroups from '../pages/admin/AdminGroups';

const AppRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/diagnostics" element={<NetworkDiagnostics />} />

          {/* Protected routes - all authenticated users */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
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
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            }
          />

          {/* Student routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="student">
                  <StudentDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/courses"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="student">
                  <MyCourses />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/scan-qr"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="student">
                  <ScanQR />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/attendance"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="student">
                  <MyAttendance />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* Teacher routes */}
          <Route
            path="/teacher/dashboard"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="teacher">
                  <TeacherDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="teacher">
                  <TeacherCourses />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/sessions"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="teacher">
                  <TeacherSessions />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses/:courseId/sessions"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="teacher">
                  <TeacherCourseSessions />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/sessions/create"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="teacher">
                  <CreateSession />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/sessions/:sessionId"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="teacher">
                  <SessionDetail />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/sessions/:sessionId/qr"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="teacher">
                  <SessionQR />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/sessions/:sessionId/attendances"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="teacher">
                  <SessionAttendances />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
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

          <Route
            path="/admin/users"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="admin">
                  <AdminUsers />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="admin">
                  <AdminCourses />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/departments"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="admin">
                  <AdminDepartments />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/enrollments"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="admin">
                  <AdminEnrollments />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/sessions"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="admin">
                  <AdminSessions />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/notifications"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="admin">
                  <AdminNotifications />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/classrooms"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="admin">
                  <AdminClassrooms />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/groups"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole="admin">
                  <AdminGroups />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* Redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default AppRoutes;
