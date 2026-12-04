import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';

// Signed-in users don't need to see Login/Signup again
export default function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner fullScreen />;
  return user ? <Navigate to="/tasks" replace /> : <Outlet />;
}
