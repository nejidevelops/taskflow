import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from "../features/auth/AuthContext"
import LoadingSpinner from './ui/LoadingSpinner';

export default function   ProtectedRoute() {
  const { user, loading } = useAuth();

  if(loading) {
    return <LoadingSpinner label='Checking your session...' fullPage />
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}