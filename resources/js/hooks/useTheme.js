// --- useTheme -------------------------------------------------------------
// Hook to read tenant theme values and apply them on mount.

import { useEffect } from 'react';
import { useTenantStore } from '../store/useTenantStore';

export const useTheme = () => {
  const { tenant, applyTheme } = useTenantStore();

  useEffect(() => {
  applyTheme();
  }, [tenant]);

  return {
  primaryColor: tenant?.primaryColor ?? '#d97706',
  tenantName: tenant?.name ?? 'BrewTracks',
  tier: tenant?.tier ?? 'popup',
  currency: tenant?.currency ?? 'Php',
  };
};
