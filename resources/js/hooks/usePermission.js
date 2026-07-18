// ─── usePermission ────────────────────────────────────────────────────────
// Convenience hook to check module access for the current role.

import { useAuthStore } from '../store/useAuthStore';

export const usePermission = () => {
  const { can, currentRole, user } = useAuthStore();
  return { can, role: currentRole, user };
};
