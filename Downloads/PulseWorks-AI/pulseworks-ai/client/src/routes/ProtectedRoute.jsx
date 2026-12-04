import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';

/**
 * Navigation guard. Unauthenticated visitors are sent to /login and the
 * path they wanted is kept in location.state.from for post-login redirect.
 * Pass roles={['admin']} to also enforce a role on the client side.
 */
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner fullScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/tasks" replace />;
  return <Outlet />;
}
