import { type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getAuthState } from '../utils/auth';

type ProtectedRouteProps = {
  children: ReactNode;
  requireProfileComplete?: boolean;
};

export default function ProtectedRoute({ children, requireProfileComplete = false }: ProtectedRouteProps) {
  const location = useLocation();
  const authState = getAuthState();

  if (!authState.authenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!requireProfileComplete && authState.profileComplete) {
    return <Navigate to="/dashboard" replace />;
  }

  if (requireProfileComplete && !authState.profileComplete) {
    return <Navigate to="/complete-profile" replace />;
  }

  return <>{children}</>;
}
