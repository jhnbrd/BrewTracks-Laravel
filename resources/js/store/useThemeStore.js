// ─── Theme Store ──────────────────────────────────────────────────────────
// Manages dark/light mode AND full multi-color theme (primary, secondary, accent).
// BrewTracks SaaS brand: deep coffee brown + burnt orange + golden amber.

import { create } from 'zustand';

// ─── BrewTracks Brand Presets ─────────────────────────────────────────────
export const THEME_PRESETS = [
  {
    id: 'brewtracks',
    name: 'BrewTracks',
    description: 'Default brand — coffee brown & burnt orange',
    colors: {
      primary:       '#c45d1a',
      primaryLight:  '#e8804b',
      primaryDark:   '#9b4510',
      secondary:     '#5c2400',
      secondaryLight:'#7c3a00',
      secondaryDark: '#3d1600',
      accent:        '#e8a04b',
      accentLight:   '#f5c07a',
      accentDark:    '#c47e2a',
    },
  },
  {
    id: 'amber',
    name: 'Amber Brew',
    description: 'Warm amber & gold',
    colors: {
      primary:       '#d97706',
      primaryLight:  '#f59e0b',
      primaryDark:   '#b45309',
      secondary:     '#92400e',
      secondaryLight:'#b45309',
      secondaryDark: '#78350f',
      accent:        '#fbbf24',
      accentLight:   '#fcd34d',
      accentDark:    '#f59e0b',
    },
  },
  {
    id: 'emerald',
    name: 'Matcha Garden',
    description: 'Fresh emerald & sage green',
    colors: {
      primary:       '#059669',
      primaryLight:  '#10b981',
      primaryDark:   '#047857',
      secondary:     '#064e3b',
      secondaryLight:'#065f46',
      secondaryDark: '#022c22',
      accent:        '#34d399',
      accentLight:   '#6ee7b7',
      accentDark:    '#10b981',
    },
  },
  {
    id: 'sky',
    name: 'Blue Horizon',
    description: 'Ocean blue & steel',
    colors: {
      primary:       '#0284c7',
      primaryLight:  '#0ea5e9',
      primaryDark:   '#0369a1',
      secondary:     '#075985',
      secondaryLight:'#0c4a6e',
      secondaryDark: '#082f49',
      accent:        '#38bdf8',
      accentLight:   '#7dd3fc',
      accentDark:    '#0ea5e9',
    },
  },
  {
    id: 'rose',
    name: 'Berry Blend',
    description: 'Bold rose & crimson',
    colors: {
      primary:       '#e11d48',
      primaryLight:  '#f43f5e',
      primaryDark:   '#be123c',
      secondary:     '#881337',
      secondaryLight:'#9f1239',
      secondaryDark: '#4c0519',
      accent:        '#fb7185',
      accentLight:   '#fda4af',
      accentDark:    '#f43f5e',
    },
  },
  {
    id: 'violet',
    name: 'Lavender Latte',
    description: 'Royal purple & indigo',
    colors: {
      primary:       '#7c3aed',
      primaryLight:  '#8b5cf6',
      primaryDark:   '#6d28d9',
      secondary:     '#4c1d95',
      secondaryLight:'#5b21b6',
      secondaryDark: '#2e1065',
      accent:        '#a78bfa',
      accentLight:   '#c4b5fd',
      accentDark:    '#8b5cf6',
    },
  },
  {
    id: 'slate',
    name: 'Midnight Espresso',
    description: 'Monochrome dark & steel',
    colors: {
      primary:       '#475569',
      primaryLight:  '#64748b',
      primaryDark:   '#334155',
      secondary:     '#1e293b',
      secondaryLight:'#334155',
      secondaryDark: '#0f172a',
      accent:        '#94a3b8',
      accentLight:   '#cbd5e1',
      accentDark:    '#64748b',
    },
  },
];

/** Apply theme colors as CSS custom properties on the document root */
const applyColors = (colors, mode) => {
  const root = document.documentElement;
  Object.entries(colors).forEach(([key, val]) => {
    const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    root.style.setProperty(`--color-${cssKey}`, val);
  });
  root.setAttribute('data-mode', mode);
};

export const useThemeStore = create((set, get) => ({
  // State
  mode: 'dark',                    // 'dark' | 'light'
  preset: THEME_PRESETS[0],        // Default: BrewTracks brand
  customColors: null,              // Override if user picks custom

  // Actions
  /** Toggle dark/light mode */
  toggleMode: () => {
    const next = get().mode === 'dark' ? 'light' : 'dark';
    set({ mode: next });
    applyColors(get().preset.colors, next);
    document.documentElement.setAttribute('data-mode', next);
  },

  setMode: (mode) => {
    set({ mode });
    document.documentElement.setAttribute('data-mode', mode);
    applyColors(get().preset.colors, mode);
  },

  /** Switch to a preset theme */
  applyPreset: (presetId) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId) ?? THEME_PRESETS[0];
    set({ preset, customColors: null });
    applyColors(preset.colors, get().mode);
  },

  /** Apply custom color overrides (from tenant settings) */
  applyCustomColors: (colors) => {
    set({ customColors: colors });
    applyColors(colors, get().mode);
  },

  /** Initialize — call on app mount */
  init: () => {
    const { preset, mode } = get();
    applyColors(preset.colors, mode);
    document.documentElement.setAttribute('data-mode', mode);
  },

  /** Used by tenant store to load a tenant's saved theme */
  applyTenantTheme: (tenantTheme) => {
    if (tenantTheme?.presetId) {
      const preset = THEME_PRESETS.find((p) => p.id === tenantTheme.presetId) ?? THEME_PRESETS[0];
      set({ preset });
      applyColors(preset.colors, get().mode);
    } else if (tenantTheme?.colors) {
      applyColors(tenantTheme.colors, get().mode);
    }
  },
}));
