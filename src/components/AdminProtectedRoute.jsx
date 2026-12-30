import { Navigate, Outlet } from 'react-router-dom';
import { adminHomeForRole, useAdminAuth } from '../context/AdminAuthContext';

// Enforces BR-10 (Admin Role Separation):
// Finance staff cannot access Dispatcher/Super Admin routes, and Dispatchers cannot modify prices or salaries.
export default function AdminProtectedRoute({ allowedRoles }) {
  const { isAdminAuthenticated, adminRole } = useAdminAuth();

  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(adminRole)) {
    return <Navigate to={adminHomeForRole(adminRole)} replace />;
  }

  return <Outlet />;
}
