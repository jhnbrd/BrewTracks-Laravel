// ─── Sidebar V3 ───────────────────────────────────────────────────────────
// Role-aware, collapsible sidebar with chevron dropdown parent groups.
// Clicking label navigates to parent route; chevron toggles child list.

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore, SYSTEM_ROLES, ROLE_MODULE_ACCESS } from '../../store/useAuthStore';
import { useTenantStore } from '../../store/useTenantStore';
import { useThemeStore } from '../../store/useThemeStore';
import { Avatar } from '../ui/index';
import { clsx } from 'clsx';
import {
    LayoutDashboard, ShoppingCart, Package, Truck, DollarSign,
    CreditCard, BarChart3, Settings, GitBranch, Shield,
    ChevronDown, Coffee, X,
    Zap, BookOpen, PanelLeftClose, PanelLeftOpen,
    Archive, Tags, ListOrdered, UserCog, Coins, Wheat, Calendar,
    Users, Server, Building2, ClipboardCheck, LogOut, Heart, HelpCircle, FileText,
} from 'lucide-react';

// ─── Nav Registry ─────────────────────────────────────────────────────────
// Flat array. Items with `children` render as chevron-dropdown parent groups.
const NAV_REGISTRY = [
    { key: 'dashboard', label: 'Dashboard', to: '/app/dashboard', icon: LayoutDashboard, module: 'dashboard', section: 'Operations' },
    { key: 'pos', label: 'Point of Sale', to: '/app/pos', icon: ShoppingCart, module: 'pos', section: 'Operations' },
    { key: 'orders', label: 'Order List', to: '/app/orders', icon: ListOrdered, module: 'orders', section: 'Operations' },
    {
        key: 'inventory', label: 'Inventory', to: '/app/inventory', icon: Package, module: 'inventory', section: 'Inventory & Products',
        children: [
            { key: 'inventory.stock', label: 'Ingredient Stock', to: '/app/inventory', icon: Wheat },
            { key: 'inventory.batches', label: 'Batch Management', to: '/app/inventory/batches', icon: Archive },
            { key: 'inventory.costs', label: 'Indirect Costs', to: '/app/inventory/costs', icon: DollarSign },
            { key: 'inventory.pricing', label: 'Pricing Manager', to: '/app/inventory/pricing', icon: Tags },
        ],
    },
    { key: 'products', label: 'Products', to: '/app/products', icon: Coffee, module: 'products', section: 'Inventory & Products' },
    {
        key: 'procurement', label: 'Procurement', to: '/app/procurement', icon: Truck, module: 'procurement', section: 'Commerce',
        children: [
            { key: 'procurement.orders', label: 'Purchase Orders', to: '/app/procurement' },
            { key: 'procurement.suppliers', label: 'Suppliers', to: '/app/procurement/suppliers' },
        ],
    },
    {
        key: 'payroll', label: 'Payroll', to: '/app/payroll', icon: Coins, module: 'payroll', section: 'Finance',
        children: [
            { key: 'payroll.employees', label: 'Employee Settings', to: '/app/payroll/employees' },
            { key: 'payroll.runs', label: 'Payroll Runs', to: '/app/payroll/runs' },
        ],
    },
    {
        key: 'finance', label: 'Finance', to: '/app/finance/ledger', icon: BookOpen, module: 'finance', section: 'Finance',
        children: [
            { key: 'finance.ledger', label: 'Ledger Journal', to: '/app/finance/ledger' },
        ],
    },
    { key: 'reports', label: 'Reports', to: '/app/reports', icon: BarChart3, module: 'reports', section: 'Finance' },


    {
        key: 'users', label: 'Users', to: '/app/users', icon: Users, module: 'users', section: 'Staff & Management',
        children: [
            { key: 'users.roles', label: 'Role Builder', to: '/app/users/roles', icon: Shield },
        ],
    },
    { key: 'employees', label: 'Employees', to: '/app/employees', icon: Users, module: 'employees', section: 'Staff & Management' },
    { key: 'branches', label: 'Branches', to: '/app/branches', icon: GitBranch, module: 'branches', section: 'Staff & Management' },
    { key: 'audit', label: 'Audit Logs', to: '/app/audit', icon: Shield, module: 'audit', section: 'System' },
    { key: 'archive', label: 'Archive', to: '/app/archive', icon: Archive, module: 'archive', section: 'System' },
    { key: 'billing', label: 'Billing', to: '/app/billing', icon: CreditCard, module: 'billing', section: 'System' },
    { key: 'settings', label: 'Settings', to: '/app/settings', icon: Settings, module: 'settings', section: 'System' },
    { key: 'help', label: 'Help & Terms', to: '/app/help', icon: HelpCircle, module: 'help', section: 'System' },
    { key: 'policies', label: 'Policies & Terms', to: '/app/security-policies', icon: FileText, module: 'help', section: 'System' },
    {
        key: 'approvals', label: 'Void Approvals', to: '/app/approvals', icon: ClipboardCheck, module: 'approvals', section: 'System',
        scopedTo: [SYSTEM_ROLES.TENANT_OWNER, SYSTEM_ROLES.MANAGER]
    },
    // ── SuperAdmin-only nav items ─────────────────────────────────────────
    { key: 'sa.dashboard', label: 'Dashboard', to: '/app/superadmin', icon: Zap, module: 'superadmin', section: 'Overview', scopedTo: [SYSTEM_ROLES.SUPERADMIN] },
    { key: 'sa.tenants', label: 'Tenants', to: '/app/superadmin/tenants', icon: Building2, module: 'superadmin', section: 'Tenants', scopedTo: [SYSTEM_ROLES.SUPERADMIN] },
    { key: 'sa.subscriptions', label: 'Subscriptions', to: '/app/superadmin/subscriptions', icon: DollarSign, module: 'superadmin', section: 'Tenants', scopedTo: [SYSTEM_ROLES.SUPERADMIN] },
    { key: 'sa.audit', label: 'Audit & Security', to: '/app/superadmin/audit', icon: Shield, module: 'superadmin', section: 'Monitoring', scopedTo: [SYSTEM_ROLES.SUPERADMIN] },
    { key: 'sa.system', label: 'System Health', to: '/app/superadmin/system', icon: Server, module: 'superadmin', section: 'Monitoring', scopedTo: [SYSTEM_ROLES.SUPERADMIN] },
];

/** Returns keys of all parent items whose child routes match the current path */
function getActiveParentKeys(pathname) {
    return NAV_REGISTRY
        .filter(item => item.children && item.children.some(c => pathname === c.to || pathname.startsWith(c.to + '/')))
        .map(item => item.key);
}

export const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
    const { currentRole, user, canAccess, logout } = useAuthStore();
    const { tenant } = useTenantStore();
    const { mode } = useThemeStore();
    const roleInfo = ROLE_MODULE_ACCESS[currentRole];
    const isSuperAdmin = currentRole === SYSTEM_ROLES.SUPERADMIN;
    const navigate = useNavigate();
    const location = useLocation();

    // Expanded state per parent key
    const [expanded, setExpanded] = useState(() => {
        const activeParents = getActiveParentKeys(location.pathname);
        return Object.fromEntries(activeParents.map(k => [k, true]));
    });
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);

    // Auto-expand parent when a child route becomes active
    useEffect(() => {
        const activeParents = getActiveParentKeys(location.pathname);
        if (activeParents.length > 0) {
            setExpanded(prev => {
                const next = { ...prev };
                activeParents.forEach(k => { next[k] = true; });
                return next;
            });
        }
    }, [location.pathname]);

    const closeMobile = () => setMobileOpen(false);

    const toggleExpand = (key, e) => {
        e.stopPropagation();
        setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
    };

    /** True when any child of this parent item is the active route */
    const hasActiveChild = (item) =>
        item.children
            ? item.children.some(c => location.pathname === c.to || location.pathname.startsWith(c.to + '/'))
            : false;

    /** True when this simple item's route is active */
    const isSimpleActive = (to) => {
        if (to === '/app/dashboard') return location.pathname === '/app/dashboard' || location.pathname === '/app';
        if (to === '/app/inventory') return location.pathname === '/app/inventory';
        if (to === '/app/procurement') return location.pathname === '/app/procurement';
        if (to === '/app/finance/ledger') return location.pathname.startsWith('/app/finance');
        // SA routes: exact match for dashboard to avoid highlighting when on sub-pages
        if (to === '/app/superadmin') return location.pathname === '/app/superadmin';
        return location.pathname === to || location.pathname.startsWith(to + '/');
    };

    return (
        <>
            {/* Mobile overlay */}
            {mobileOpen && (
                <div className="sidebar-overlay visible" onClick={closeMobile} />
            )}

            <nav className={clsx('app-sidebar', collapsed && !mobileOpen && 'collapsed', mobileOpen && 'mobile-open')}>
                {/* Header: branding + collapse toggle */}
                <div className="border-b flex-shrink-0" style={{ borderColor: 'var(--surface-border)', height: 'var(--header-height)' }}>
                    {(!collapsed || mobileOpen) ? (
                        <div className="flex items-center gap-2 px-3 h-full">
                            {/* ── Branding: tenant name for regular users, BrewTracks logo for SA ── */}
                            {isSuperAdmin ? (
                                <div className="px-2 py-1 rounded-xl flex-shrink-0" style={{ background: 'var(--color-primary)' }}>
                                    <img
                                        src="/brewtracks-logo.png"
                                        alt="BrewTracks"
                                        className="h-7 w-auto"
                                        style={{ maxWidth: 120, objectFit: 'contain', display: 'block', filter: 'brightness(0) invert(1)' }}
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                    {tenant?.logo ? (
                                        <img src={tenant.logo} alt={tenant.name} className="h-8 w-8 rounded-lg object-cover flex-shrink-0" />
                                    ) : (
                                        <div
                                            className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                                            style={{ background: tenant?.primaryColor || 'var(--color-primary)' }}
                                        >
                                            {tenant?.name?.charAt(0).toUpperCase() ?? 'B'}
                                        </div>
                                    )}
                                    <span className="font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                                        {tenant?.name ?? 'My Business'}
                                    </span>
                                </div>
                            )}
                            <div className="flex-1" />
                            <button onClick={() => setCollapsed(true)}
                                className="p-1.5 rounded-lg hidden lg:flex items-center justify-center transition-colors hover:opacity-70 flex-shrink-0"
                                style={{ color: 'var(--text-muted)' }} title="Collapse sidebar">
                                <PanelLeftClose size={16} />
                            </button>
                            <button onClick={closeMobile}
                                className="p-1.5 rounded-lg lg:hidden flex-shrink-0"
                                style={{ color: 'var(--text-muted)' }}>
                                <X size={16} />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <button onClick={() => setCollapsed(false)}
                                className="p-1.5 rounded-lg flex items-center justify-center transition-colors hover:opacity-70"
                                style={{ color: 'var(--text-muted)' }} title="Expand sidebar">
                                {isSuperAdmin ? (
                                    <div className="h-7 w-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                                        style={{ background: 'var(--color-primary)' }}>BT</div>
                                ) : (
                                    <div className="h-7 w-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                                        style={{ background: tenant?.primaryColor || 'var(--color-primary)' }}>
                                        {tenant?.name?.charAt(0).toUpperCase() ?? 'B'}
                                    </div>
                                )}
                            </button>
                        </div>
                    )}
                </div>

                {/* Scrollable nav body */}
                <div className="flex-1 overflow-y-auto py-2" style={{ height: 'calc(100vh - var(--header-height) - 72px)' }}>
                    <div className="px-2 space-y-0.5">
                        {(() => {
                            let lastSection = null;
                            return NAV_REGISTRY.map((item) => {
                                // Scope check (e.g. superadmin only)
                                if (item.scopedTo && !item.scopedTo.includes(currentRole)) return null;
                                // Module access check
                                if (!canAccess(item.module)) return null;

                                const showSectionLabel = (!collapsed || mobileOpen) && item.section && item.section !== lastSection;
                                if (showSectionLabel) lastSection = item.section;

                                if (item.children) {
                                    // ── Parent item with chevron ──────────────────────────
                                    const childActive = hasActiveChild(item);
                                    const isExp = expanded[item.key] ?? false;

                                    return (
                                        <div key={item.key}>
                                            {showSectionLabel && (
                                                <p className="px-2 pt-3 pb-1 text-xs font-bold uppercase tracking-widest select-none"
                                                    style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
                                                    {item.section}
                                                </p>
                                            )}
                                            {/* Parent row */}
                                            <div className={clsx('nav-item', childActive && 'active')} style={{ cursor: 'default' }}>
                                                {/* Icon + label navigates to parent */}
                                                <button
                                                    className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                                                    style={{ background: 'none', border: 'none', padding: 0, color: 'inherit', cursor: 'pointer' }}
                                                    onClick={() => { navigate(item.to); closeMobile(); }}
                                                    title={collapsed && !mobileOpen ? item.label : undefined}
                                                >
                                                    <item.icon size={17} className="flex-shrink-0" />
                                                    {(!collapsed || mobileOpen) && (
                                                        <span className="truncate">{item.label}</span>
                                                    )}
                                                </button>
                                                {/* Chevron toggles expand/collapse */}
                                                {(!collapsed || mobileOpen) && (
                                                    <button
                                                        onClick={(e) => toggleExpand(item.key, e)}
                                                        style={{
                                                            background: 'none', border: 'none', padding: '2px',
                                                            color: 'inherit', flexShrink: 0, cursor: 'pointer',
                                                            transform: isExp ? 'rotate(0deg)' : 'rotate(-90deg)',
                                                            transition: 'transform 0.2s',
                                                        }}
                                                        aria-label={isExp ? 'Collapse' : 'Expand'}
                                                    >
                                                        <ChevronDown size={13} />
                                                    </button>
                                                )}
                                            </div>

                                            {/* Child items */}
                                            {isExp && (!collapsed || mobileOpen) && (
                                                <div className="mt-0.5 space-y-0.5 pl-3"
                                                    style={{ borderLeft: '2px solid var(--surface-border)', marginLeft: '1rem' }}>
                                                    {item.children.map((child) => {
                                                        const active = isSimpleActive(child.to);
                                                        return (
                                                            <button
                                                                key={child.key}
                                                                onClick={() => { navigate(child.to); closeMobile(); }}
                                                                className={clsx('nav-item w-full text-left', active && 'active')}
                                                                style={{ background: 'none', border: 'none' }}
                                                            >
                                                                {child.icon && <child.icon size={15} className="flex-shrink-0" />}
                                                                <span className="truncate">{child.label}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                }

                                // ── Simple item ────────────────────────────────────────────
                                const active = isSimpleActive(item.to);
                                return (
                                    <div key={item.key}>
                                        {showSectionLabel && (
                                            <p className="px-2 pt-3 pb-1 text-xs font-bold uppercase tracking-widest select-none"
                                                style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
                                                {item.section}
                                            </p>
                                        )}
                                        <button
                                            onClick={() => { navigate(item.to); closeMobile(); }}
                                            className={clsx('nav-item w-full text-left', active && 'active')}
                                            style={{ background: 'none', border: 'none' }}
                                            title={collapsed && !mobileOpen ? item.label : undefined}
                                        >
                                            <item.icon size={17} className="flex-shrink-0" />
                                            {(!collapsed || mobileOpen) && (
                                                <span className="truncate">{item.label}</span>
                                            )}
                                        </button>
                                    </div>
                                );
                            });
                        })()}
                    </div>
                </div>

                {/* User section + profile menu */}
                <div className="px-2 py-3 border-t relative" style={{ borderColor: 'var(--surface-border)' }}>
                    {/* Profile popup menu */}
                    {profileMenuOpen && (
                        <div className="absolute bottom-full left-2 right-2 mb-1 rounded-xl shadow-xl overflow-hidden z-50"
                            style={{ background: 'var(--surface-overlay)', border: '1px solid var(--surface-border)' }}>
                            <button
                                onClick={() => { setProfileMenuOpen(false); navigate('/app/profile'); closeMobile(); }}
                                className="w-full flex items-center gap-2.5 px-4 py-3 text-sm font-medium transition-opacity hover:opacity-70 text-left"
                                style={{ color: 'var(--text-primary)' }}
                            >
                                <UserCog size={15} style={{ color: 'var(--text-muted)' }} />
                                Profile Settings
                            </button>
                            <div className="h-px mx-3" style={{ background: 'var(--surface-border)' }} />
                            <button
                                onClick={() => { setProfileMenuOpen(false); logout(); navigate('/'); }}
                                className="w-full flex items-center gap-2.5 px-4 py-3 text-sm font-medium transition-opacity hover:opacity-70 text-left"
                                style={{ color: 'var(--color-error)' }}
                            >
                                <LogOut size={15} />
                                Logout
                            </button>
                        </div>
                    )}

                    {(!collapsed || mobileOpen) ? (
                        <div
                            className="flex items-center gap-2.5 rounded-xl p-2.5 cursor-pointer hover:opacity-80 transition-opacity"
                            style={{ background: 'var(--surface-raised)' }}
                            onClick={() => setProfileMenuOpen(v => !v)}
                        >
                            <Avatar name={user?.name} size="sm" />
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
                                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{roleInfo?.label}</p>
                            </div>
                            <ChevronDown size={13} style={{ color: 'var(--text-muted)', transform: profileMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }} />
                        </div>
                    ) : (
                        <div className="flex justify-center cursor-pointer" onClick={() => setProfileMenuOpen(v => !v)}>
                            <Avatar name={user?.name} size="sm" />
                        </div>
                    )}
                </div>
            </nav>
        </>
    );
};
