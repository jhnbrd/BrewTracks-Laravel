// ─── Header V2 ────────────────────────────────────────────────────────────
// Sticky header with breadcrumbs, dark/light toggle, notifications, user menu.

import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuditStore } from '../../store/useAuditStore';
import { Sun, Moon, Menu, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

const BREADCRUMB_MAP = {
    '': 'Dashboard',
    'dashboard': 'Dashboard',
    'pos': 'Point of Sale',
    'orders': 'Order List',
    'products': 'Products & Categories',
    'inventory': 'Inventory',
    'batches': 'Batch Management',
    'costs': 'Indirect Costs',
    'pricing': 'Pricing Manager',
    'procurement': 'Procurement',
    'suppliers': 'Suppliers',
    'payroll': 'Payroll',
    'employees': 'Employee Settings',
    'runs': 'Payroll Runs',
    'billing': 'Billing',
    'finance': 'Finance',
    'ledger': 'Ledger Journal',
    'users': 'User Management',
    'roles': 'Role Builder',
    'reports': 'Reports',
    'settings': 'Settings',
    'branches': 'Branches',
    'superadmin': 'SaaS Control',
    'audit': 'Audit Logs',
    'database': 'Database',
    'schedule': 'Shift & Schedule',
    'onboarding': 'Onboarding',
    'approvals': 'Void Approvals',
    'tenants': 'Tenants',
    'subscriptions': 'Subscriptions',
    'system': 'System Health',
};

export const Header = ({ onMenuToggle }) => {
    const { mode, toggleMode } = useThemeStore();
    const { getHighSeverityAlerts } = useAuditStore();
    const navigate = useNavigate();
    const location = useLocation();

    const highAlerts = getHighSeverityAlerts();

    // Breadcrumbs
    const segments = location.pathname.replace('/app', '').split('/').filter(Boolean);
    const crumbs = [{ label: 'Dashboard', to: '/app/dashboard' }, ...segments.map((s) => ({ label: BREADCRUMB_MAP[s] ?? s, to: null }))];

    return (
        <header className="app-header flex items-center px-4 gap-3 lg:gap-4">
            {/* Mobile menu btn */}
            <button
                onClick={onMenuToggle}
                className="p-2 rounded-lg lg:hidden"
                style={{ color: 'var(--text-muted)' }}
                id="mobile-menu-btn"
            >
                <Menu size={20} />
            </button>

            {/* Breadcrumbs */}
            <nav className="flex items-center gap-1 flex-1 min-w-0 overflow-hidden">
                {crumbs.map((crumb, i) => (
                    <span key={i} className="flex items-center gap-1">
                        {i > 0 && <ChevronRight size={12} style={{ color: 'var(--text-disabled)' }} />}
                        <span
                            className={clsx(
                                'text-sm font-semibold truncate max-w-[140px] sm:max-w-none',
                                i === crumbs.length - 1 ? '' : 'hidden sm:block'
                            )}
                            style={{ color: i === crumbs.length - 1 ? 'var(--text-primary)' : 'var(--text-muted)' }}
                        >
                            {crumb.label}
                        </span>
                    </span>
                ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1 sm:gap-2">
                {/* High security alert badge */}
                {highAlerts.length > 0 && (
                    <button
                        onClick={() => navigate('/app/audit')}
                        className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold"
                        style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                        {highAlerts.length} Alert{highAlerts.length > 1 ? 's' : ''}
                    </button>
                )}

                {/* Dark/Light toggle */}
                <button
                    id="theme-toggle"
                    onClick={toggleMode}
                    className="p-2 rounded-lg transition-colors hover:opacity-70"
                    style={{ color: 'var(--text-secondary)', background: 'var(--surface-raised)' }}
                    title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                    {mode === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                </button>

            </div>
        </header>
    );
};
