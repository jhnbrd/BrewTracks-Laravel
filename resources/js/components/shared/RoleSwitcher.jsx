// ─── Role Switcher V2 ─────────────────────────────────────────────────────
// Floating demo mode panel with 6 roles and theme switcher.

import { useState } from 'react';
import { useAuthStore, SYSTEM_ROLES, ROLE_MODULE_ACCESS } from '../../store/useAuthStore';
import { useThemeStore, THEME_PRESETS } from '../../store/useThemeStore';
import { useAuditStore } from '../../store/useAuditStore';
import { Badge } from '../ui/index';
import { ChevronUp, ChevronDown, Palette, Shield, Crown, Target, Coffee, Package, Briefcase, Users, Layers } from 'lucide-react';
import { clsx } from 'clsx';

const ROLE_ICONS = {
    [SYSTEM_ROLES.SUPERADMIN]: Shield,
    [SYSTEM_ROLES.TENANT_OWNER]: Crown,
    [SYSTEM_ROLES.MANAGER]: Target,
    [SYSTEM_ROLES.BARISTA]: Coffee,
    [SYSTEM_ROLES.INVENTORY_MANAGER]: Package,
    [SYSTEM_ROLES.HR_ACCOUNTANT]: Briefcase,
};

const ROLE_OPTIONS = [
    { role: SYSTEM_ROLES.TENANT_OWNER },
    { role: SYSTEM_ROLES.MANAGER },
    { role: SYSTEM_ROLES.BARISTA },
    { role: SYSTEM_ROLES.INVENTORY_MANAGER },
    { role: SYSTEM_ROLES.HR_ACCOUNTANT },
];

export const RoleSwitcher = () => {
    const { currentRole, switchRole, isDemoMode } = useAuthStore();
    const { preset, applyPreset } = useThemeStore();
    const { logSecurity } = useAuditStore();
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState('roles');

    if (!isDemoMode) return null;

    const handleSwitch = (role) => {
        switchRole(role);
        logSecurity({ type: 'ROLE_SWITCHED', user: 'demo_mode', details: `Demo mode: switched to ${ROLE_MODULE_ACCESS[role]?.label}`, severity: 'low' });
    };

    return (
        <div className="demo-panel">
            {/* Panel */}
            {open && (
                <div
                    className="mb-2 rounded-2xl border shadow-2xl overflow-hidden scale-in"
                    style={{ background: 'var(--surface-base)', borderColor: 'var(--surface-border)', width: 280 }}
                >
                    {/* Header */}
                    <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: 'var(--surface-border)' }}>
                        <Layers size={14} style={{ color: 'var(--color-primary)' }} />
                        <span className="text-sm font-black" style={{ color: 'var(--text-primary)' }}>Demo Mode</span>
                        <span className="flex-1" />
                        <div className="flex">
                            {['roles', 'theme'].map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setTab(t)}
                                    className={clsx('px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-colors', tab === t ? 'bg-[var(--color-primary)] text-white' : '')}
                                    style={{ color: tab !== t ? 'var(--text-muted)' : undefined }}
                                >
                                    {t === 'roles' ? 'Roles' : 'Theme'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Roles Tab */}
                    {tab === 'roles' && (
                        <div className="p-3 space-y-1.5">
                            <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>Switch UI by role access. Changes apply instantly.</p>
                            {ROLE_OPTIONS.map(({ role }) => {
                                const info = ROLE_MODULE_ACCESS[role];
                                const active = currentRole === role;
                                const RoleIcon = ROLE_ICONS[role] ?? Users;
                                return (
                                    <button
                                        key={role}
                                        onClick={() => handleSwitch(role)}
                                        className={clsx(
                                            'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all',
                                            active
                                                ? 'border-[var(--color-primary)] bg-[color-mix(in_srgb,var(--color-primary)_10%,transparent)]'
                                                : 'border-transparent hover:border-[var(--surface-border)]'
                                        )}
                                        style={{ background: active ? undefined : 'var(--surface-raised)' }}
                                        id={`demo-role-${role}`}
                                    >
                                        <RoleIcon size={16} style={{ color: active ? 'var(--color-primary)' : 'var(--text-muted)', flexShrink: 0 }} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>{info?.label}</p>
                                            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{info?.description}</p>
                                        </div>
                                        {active && <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] flex-shrink-0" />}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Theme Tab */}
                    {tab === 'theme' && (
                        <div className="p-3">
                            <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>Select a color preset for this tenant's dashboard.</p>
                            <div className="grid grid-cols-2 gap-2">
                                {THEME_PRESETS.map((p) => (
                                    <button
                                        key={p.id}
                                        onClick={() => applyPreset(p.id)}
                                        className={clsx(
                                            'flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all',
                                            preset.id === p.id
                                                ? 'border-[var(--color-primary)]'
                                                : 'border-transparent hover:border-[var(--surface-border)]'
                                        )}
                                        style={{ background: 'var(--surface-raised)' }}
                                        id={`demo-theme-${p.id}`}
                                    >
                                        <div className="flex gap-1 flex-shrink-0">
                                            <div className="w-4 h-4 rounded-full" style={{ background: p.colors.primary }} />
                                            <div className="w-4 h-4 rounded-full" style={{ background: p.colors.secondary }} />
                                            <div className="w-4 h-4 rounded-full" style={{ background: p.colors.accent }} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>{p.name}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Toggle Button */}
            <button
                id="demo-mode-toggle"
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm shadow-2xl border transition-all hover:opacity-90"
                style={{ background: 'var(--surface-base)', borderColor: 'var(--surface-border)', color: 'var(--text-primary)' }}
            >
                <Layers size={14} />
                <span className="hidden sm:block">Demo Mode</span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{ROLE_MODULE_ACCESS[currentRole]?.label}</span>
                {open ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </button>
        </div>
    );
};
