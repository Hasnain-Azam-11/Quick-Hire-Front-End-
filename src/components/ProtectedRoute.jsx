import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAuthSession } from '../api/token';

// Guards a group of routes based on the stored JWT access token and `is_worker`.
// Opening the /worker area as a user who holds both roles switches them into worker mode.
export default function ProtectedRoute({ allowedRole, guestRedirect = '/login' }) {
  const { isAuthenticated, isWorker, role, roles, switchRole } = useAuth();
  const location = useLocation();
  const session = getAuthSession();

  const hasAccessToken = Boolean(session.access && isAuthenticated);
  const workerAllowed = Boolean(isWorker || session.isWorker || roles.includes('worker'));
  const permitted =
    hasAccessToken &&
    (!allowedRole || (allowedRole === 'worker' ? workerAllowed : roles.includes(allowedRole)));

  useEffect(() => {
    if (permitted && allowedRole && role !== allowedRole) {
      switchRole(allowedRole);
    }
  }, [permitted, allowedRole, role, switchRole]);

  if (!hasAccessToken) {
    return <Navigate to={guestRedirect} replace state={{ from: location.pathname + location.search }} />;
  }

  if (!permitted) {
    // Only reachable for the worker area: a client who hasn't become a worker yet.
    return <Navigate to={allowedRole === 'worker' ? '/become-worker' : '/'} replace />;
  }

  return <Outlet />;
}
