import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks';

const ROLE_ROUTES = {
  student: ['student', 'common'],
  teacher: ['teacher', 'common'],
  admin: ['admin', 'teacher', 'student', 'common'],
};

export const RoleRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check if user role has access to this route
  const allowedRoles = ROLE_ROUTES[user?.role] || [];
  const hasAccess = requiredRole ? allowedRoles.includes(requiredRole) : true;

  if (!hasAccess) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};
