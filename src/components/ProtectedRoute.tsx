import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import AppShell from './AppShell';

interface ProtectedRouteProps {
  children: ReactNode;
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const token = localStorage.getItem('authToken');

  if (!token) {
    return <Navigate to="/login" />;
  }

  return <AppShell>{children}</AppShell>;
}

export default ProtectedRoute;