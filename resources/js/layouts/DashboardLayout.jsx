// ─── Dashboard Layout V2 ──────────────────────────────────────────────────

import { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { Header } from '../components/layout/Header';
import { RoleSwitcher } from '../components/shared/RoleSwitcher';
import { ErrorBoundary } from '../components/shared/ErrorBoundary';
import { ToastContainer } from '../components/ui/index';
import { useAuthStore, SYSTEM_ROLES } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { useTenantStore } from '../store/useTenantStore';
import { defaultTenant } from '../data/mockTenants';
import apiClient from '../lib/apiClient';
import axios from 'axios';

export const DashboardLayout = () => {
    const { isAuthenticated, isDemoMode, authReady, currentRole, logout } = useAuthStore();
    const { init } = useThemeStore();
    const { loadTenant } = useTenantStore();
    const location = useLocation();
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [billingGated, setBillingGated] = useState(false);
    // Concurrent session warning (BO-10)
    const [sessionRevokedModal, setSessionRevokedModal] = useState(false);
    const sessionCheckRef = useRef(null);

    // Initialize theme + restore session for protected /app routes
    useEffect(() => {
        init();
        useAuthStore.getState().initAuth();
    }, [init]);

    // BO-10: Periodic silent session check — detect if this session was revoked by a new login elsewhere
    const getTenantId = () => { try { return sessionStorage.getItem('bt_tenant_id') || ''; } catch { return ''; } };
    useEffect(() => {
        if (!isAuthenticated || isDemoMode || currentRole === SYSTEM_ROLES.SUPERADMIN) return;

        const checkSession = async () => {
            try {
                const tenantId = getTenantId();
                await axios.post('/api/auth/refresh', {}, {
                    withCredentials: true,
                    headers: tenantId ? { 'X-Tenant-ID': tenantId } : {},
                });
                // Session is still valid — no action needed
            } catch (err) {
                if (err?.response?.status === 401) {
                    // Session was revoked — another device logged in
                    clearInterval(sessionCheckRef.current);
                    setSessionRevokedModal(true);
                }
            }
        };

        // Check every 90 seconds
        sessionCheckRef.current = setInterval(checkSession, 90_000);
        return () => clearInterval(sessionCheckRef.current);
    }, [isAuthenticated, isDemoMode, currentRole]);

    // Check billing in the background — must NOT block dashboard render (API can hang on DB errors).
    useEffect(() => {
        if (!isAuthenticated || currentRole === SYSTEM_ROLES.SUPERADMIN || isDemoMode) {
            setBillingGated(false);
            return;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8_000);

        apiClient
            .get('/billing/status', { signal: controller.signal })
            .then(({ data }) => {
                if (!data?.data) return;

                const status = data.data.subscriptionStatus?.toLowerCase();
                if (status !== 'trial' && status !== 'active' && status !== 'paid') {
                    setBillingGated(true);
                }
            })
            .catch((err) => {
                if (err?.code !== 'ERR_CANCELED') {
                    console.warn('[DashboardLayout] billing status check failed — allowing access');
                }
                setBillingGated(false);
            })
            .finally(() => clearTimeout(timeoutId));

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [isAuthenticated, currentRole, isDemoMode]);

    // Load tenant: fetch real settings for live logins, mock for demo
    useEffect(() => {
        if (!isAuthenticated) return;

        if (currentRole === SYSTEM_ROLES.SUPERADMIN) {
            return;
        }

        if (isDemoMode) {
            loadTenant(defaultTenant);
            return;
        }

        apiClient.get('/settings')
            .then(({ data }) => {
                if (data?.data) {
                    const hex = data.data.primaryColor ?? defaultTenant.primaryColor;
                    // Derive light/dark shades from the primary hex for proper theming (OB-2)
                    const lighten = (h, amt = 0.15) => {
                        const n = parseInt(h.replace('#', ''), 16);
                        const r = Math.min(255, ((n >> 16) & 0xff) + Math.round(255 * amt));
                        const g = Math.min(255, ((n >> 8) & 0xff) + Math.round(255 * amt));
                        const b = Math.min(255, (n & 0xff) + Math.round(255 * amt));
                        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
                    };
                    const darken = (h, amt = 0.15) => {
                        const n = parseInt(h.replace('#', ''), 16);
                        const r = Math.max(0, ((n >> 16) & 0xff) - Math.round(255 * amt));
                        const g = Math.max(0, ((n >> 8) & 0xff) - Math.round(255 * amt));
                        const b = Math.max(0, (n & 0xff) - Math.round(255 * amt));
                        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
                    };
                    loadTenant({
                        ...defaultTenant,
                        name: data.data.businessName ?? defaultTenant.name,
                        logoUrl: data.data.logoUrl ?? defaultTenant.logoUrl,
                        currency: data.data.currency ?? defaultTenant.currency,
                        taxRate: data.data.taxRate ?? defaultTenant.taxRate,
                        primaryColor: hex,
                        primaryLight: lighten(hex),
                        primaryDark: darken(hex),
                        themePreset: data.data.themePreset ?? defaultTenant.themePreset,
                    });
                }
            })
            .catch(() => { });
    }, [isAuthenticated, isDemoMode, currentRole]);

    if (!authReady) {
        return (
            <div
                className="flex flex-col items-center justify-center gap-3"
                style={{ minHeight: '100vh', background: 'var(--surface-base)', color: 'var(--text-secondary)' }}
            >
                <div
                    className="rounded-full border-2 border-t-transparent animate-spin"
                    style={{
                        width: 40,
                        height: 40,
                        borderColor: 'var(--color-primary)',
                        borderTopColor: 'transparent',
                    }}
                />
                <p className="text-sm">Loading BrewTracks…</p>
            </div>
        );
    }
    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    // Redirect to billing page if subscription is gated (but don't redirect if already on billing)
    if (billingGated && !location.pathname.endsWith('/billing')) {
        return <Navigate to="/app/billing" replace />;
    }

    return (
        <div className="flex flex-col h-screen overflow-hidden">
            {/* Demo mode banner */}
            {isDemoMode && (
                <div style={{
                    flexShrink: 0, background: '#d97706', color: '#fff',
                    textAlign: 'center', fontSize: '0.75rem', fontWeight: 600,
                    padding: '5px 12px', letterSpacing: '0.05em',
                }}>
                    DEMO MODE — Data is not saved. Explore freely.
                </div>
            )}
            <div className="flex flex-1 overflow-hidden">
                <Sidebar
                    collapsed={collapsed}
                    setCollapsed={setCollapsed}
                    mobileOpen={mobileOpen}
                    setMobileOpen={setMobileOpen}
                />

                <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                    <Header onMenuToggle={() => setMobileOpen(true)} />
                    <main className="app-main flex-1">
                        <div className="content-area">
                            <ErrorBoundary>
                                <Outlet />
                            </ErrorBoundary>
                        </div>
                    </main>
                </div>
            </div>

            {/* Floating overlays */}
            <RoleSwitcher />
            <ToastContainer />

            {/* BO-10: Concurrent session warning modal */}
            {sessionRevokedModal && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 9999,
                    background: 'rgba(0,0,0,0.7)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', padding: '1rem',
                }}>
                    <div style={{
                        background: 'var(--surface-card)',
                        border: '1px solid var(--surface-border)',
                        borderRadius: '1rem', padding: '2rem',
                        maxWidth: '400px', width: '100%',
                    }}>
                        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                            <div style={{ marginBottom: '0.5rem', color: 'var(--color-warning)' }}><i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '2rem' }} aria-hidden /></div>
                            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                                Session Terminated
                            </h2>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                Your account was accessed from another device or browser, and your session has been revoked.
                                If this was not you, your account may be compromised.
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button
                                onClick={async () => {
                                    setSessionRevokedModal(false);
                                    await logout();
                                    navigate('/login', { state: { securityAlert: true } });
                                }}
                                style={{
                                    flex: 1, padding: '0.625rem 1rem',
                                    borderRadius: '0.75rem', fontSize: '0.875rem', fontWeight: 600,
                                    background: 'rgba(239,68,68,0.12)', color: '#ef4444',
                                    border: '1px solid rgba(239,68,68,0.25)', cursor: 'pointer',
                                }}
                            >
                                This was NOT me — Log out
                            </button>
                            <button
                                onClick={() => {
                                    setSessionRevokedModal(false);
                                    navigate('/login');
                                }}
                                style={{
                                    flex: 1, padding: '0.625rem 1rem',
                                    borderRadius: '0.75rem', fontSize: '0.875rem', fontWeight: 600,
                                    background: 'var(--color-primary)', color: '#fff',
                                    border: 'none', cursor: 'pointer',
                                }}
                            >
                                This was me — Sign in again
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
