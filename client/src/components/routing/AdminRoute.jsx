import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import FullPageSpinner from '../ui/FullPageSpinner';

// Layout route for /admin. Same bootstrap wait as ProtectedRoute, plus the
// ADMIN role check mirroring the API's requireAdmin guard (403 server-side).
export default function AdminRoute() {
  const { status, isAdmin } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageSpinner />;
  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}