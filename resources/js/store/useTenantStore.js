// --- Tenant Store ---------------------------------------------------------
// Manages the active tenant config, including theme colors.
// Colors are also injected as CSS custom properties for runtime theming.

import { create } from 'zustand';
import { defaultTenant } from '../data/mockTenants';

/** Inject CSS custom properties for the tenant theme */
const applyTheme = (tenant) => {
  const root = document.documentElement;
  root.style.setProperty('--color-primary',  tenant.primaryColor);
  root.style.setProperty('--color-primary-light',  tenant.primaryLight);
  root.style.setProperty('--color-primary-dark',  tenant.primaryDark);
  root.style.setProperty('--color-primary-50',  tenant.primary50);
  root.style.setProperty('--color-primary-100',  tenant.primary100);
};

export const useTenantStore = create((set, get) => ({
  // State
  tenant: defaultTenant,
  isLoading: false,

  // Actions
  /** Load a tenant (simulates API fetch on login) */
  loadTenant: (tenantData) => {
  const merged = { ...defaultTenant, ...tenantData };
  applyTheme(merged);
  set({ tenant: merged });
  },

  /** Update tenant settings (from the Settings page) */
  updateTenant: (updates) => {
  const updated = { ...get().tenant, ...updates };
  applyTheme(updated);
  set({ tenant: updated });
  },

  /** Apply the theme to DOM (called on app init) */
  applyTheme: () => {
  applyTheme(get().tenant);
  },

  // Derived helpers
  get currency() {
  return get().tenant?.currency ?? 'Php';
  },

  get tier() {
  return get().tenant?.tier ?? 'popup';
  },

  /** Check if a feature is available for the current tier */
  hasTierFeature: (feature) => {
  const tier = get().tenant?.tier;
  const matrix = {
  popup:  { autoInventory: false, payroll: false, customRoles: false, branches: false },
  lokal:  { autoInventory: true,  payroll: true,  customRoles: false, branches: false },
  franchise: { autoInventory: true,  payroll: true,  customRoles: true,  branches: true  },
  };
  return matrix[tier]?.[feature] ?? false;
  },
}));
