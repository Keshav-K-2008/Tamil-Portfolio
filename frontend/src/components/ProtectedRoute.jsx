import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loading from './Loading';

export default function ProtectedRoute() {
  const { admin, loading } = useAuth();
  if (loading) return <Loading label="Checking administrator session..." />;
  return admin ? <Outlet /> : <Navigate to="/faculty-access" replace />;
}
