import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { selectIsAuthenticated, useSession } from '../stores/session';


export function ProtectedRoute() {
  const isAuthenticated = useSession(selectIsAuthenticated);
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}


export function GuestRoute() {
  const isAuthenticated = useSession(selectIsAuthenticated);
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}
