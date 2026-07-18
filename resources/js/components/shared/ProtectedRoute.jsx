// ─── ProtectedRoute ────────────────────────────────────────────────────────
// Guards dashboard routes — redirects to landing if not authenticated.

import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, authReady } = useAuthStore();
  if (!authReady) return null;
  return isAuthenticated ? children : <Navigate to="/" replace />;
};
