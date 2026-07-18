// ─── Alert / Toast Store ──────────────────────────────────────────────────
// Centralized toast notifications + full-page alerts.
// Used everywhere: POS checkout, inventory warnings, auth failures, etc.

import { create } from 'zustand';

export const ALERT_TYPES = {
  SUCCESS: 'success',
  ERROR:   'error',
  WARNING: 'warning',
  INFO:    'info',
  SECURITY:'security',
};

let toastId = 1;

export const useAlertStore = create((set, get) => ({
  toasts: [],         // [ { id, type, title, message, duration } ]
  banners: [],        // Persistent page-level banners
  modals: [],         // Confirmation modals

  // ── Toasts ────────────────────────────────────────────────────────────
  toast: ({ type = 'info', title, message, duration = 4000 }) => {
    const id = toastId++;
    set((s) => ({ toasts: [...s.toasts, { id, type, title, message, duration }] }));
    // Auto-dismiss
    if (duration > 0) {
      setTimeout(() => get().dismissToast(id), duration);
    }
    return id;
  },

  success: (title, message) => get().toast({ type: 'success', title, message }),
  error:   (title, message) => get().toast({ type: 'error',   title, message, duration: 6000 }),
  warning: (title, message) => get().toast({ type: 'warning', title, message, duration: 5000 }),
  info:    (title, message) => get().toast({ type: 'info',    title, message }),
  security:(title, message) => get().toast({ type: 'security',title, message, duration: 8000 }),

  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },

  clearAll: () => set({ toasts: [] }),

  // ── Banners ───────────────────────────────────────────────────────────
  addBanner: (banner) => {
    const id = toastId++;
    set((s) => ({ banners: [...s.banners, { ...banner, id }] }));
    return id;
  },
  dismissBanner: (id) => set((s) => ({ banners: s.banners.filter((b) => b.id !== id) })),
}));
