import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAuthSession } from '../api/token';

// Guards routes using sessionStorage access token, worker verification gate, and worker_type ('team' | 'freelancer').
export default function ProtectedRoute({
  allowedRole,
  allowedWorkerType,
  guestRedirect = '/login',
}) {
  const { isAuthenticated, isWorker, workerType, workerHomePath, role, switchRole } = useAuth();
  const location = useLocation();
  const session = getAuthSession();

  const hasAccessToken = Boolean(session.access && isAuthenticated);

  const workerPermitted =
    allowedRole !== 'worker' ||
    (isWorker && (!allowedWorkerType || workerType === allowedWorkerType));

  useEffect(() => {
    if (hasAccessToken && workerPermitted && allowedRole && role !== allowedRole) {
      switchRole(allowedRole);
    }
  }, [hasAccessToken, workerPermitted, allowedRole, role, switchRole]);

  if (!hasAccessToken) {
    return <Navigate to={guestRedirect} replace state={{ from: location.pathname + location.search }} />;
  }

  if (allowedRole === 'worker' && !isWorker) {
    // Unverified / pending / non-worker users are routed to the Worker Onboarding / Verification Gate.
    return <Navigate to="/become-worker" replace />;
  }

  if (allowedRole === 'worker' && allowedWorkerType && workerType !== allowedWorkerType) {
    return <Navigate to={workerHomePath} replace />;
  }

  return <Outlet />;
}
