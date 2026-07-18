// --- SuperAdmin Dashboard — Global SaaS Control Panel ----------------------
// Tabbed submodules: Overview | Tenants | Subscriptions | Audit Logs | System

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { startOfMonth, endOfMonth } from 'date-fns';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
    Building2, DollarSign, Users, Activity, Server, Eye, EyeOff, Shield,
    TrendingUp, TrendingDown, AlertCircle, XCircle, Zap,
    AlertTriangle, BarChart3, Settings,
    Search, Download, LogIn, CheckCircle2, X,
} from 'lucide-react';
import { StatCard, Card, Badge, Button } from '../../../components/ui/index';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { CollapsibleFilters } from '../../../components/shared/CollapsibleFilters';
import {
    useSuperAdminActiveTenantCount,
    useSuperAdminDashboard,
    useSuperAdminSubscriptions,
    useSuperAdminAuditLogs,
    useSuperAdminSystemHealth,
    useSuperAdminTenantDetail,
    useSuperAdminTenants,
} from '../../../hooks/useApi';
import { useAuthStore, SYSTEM_ROLES } from '../../../store/useAuthStore';
import { clsx } from 'clsx';
import { downloadCsv } from '../../../utils/exportCsv';

const fmt = (n) => `P${Number(n).toLocaleString()}`;

const fmtBytes = (bytes) => {
    const b = Number(bytes) || 0;
    if (b >= 1e9) return `${(b / 1e9).toFixed(1)} GB`;
    if (b >= 1e6) return `${(b / 1e6).toFixed(1)} MB`;
    if (b >= 1e3) return `${(b / 1e3).toFixed(1)} KB`;
    return `${b} B`;
};

const fmtTs = (ts) => {
    try {
        return new Date(ts).toLocaleString('en-PH', { dateStyle: 'short', timeStyle: 'short' });
    } catch {
        return ts;
    }
};

const TIER_LABELS = { popup: 'Pop-up/Kiosk', lokal: 'Lokal', franchise: 'Franchise' };
const TIER_VARIANT = { popup: 'success', lokal: 'primary', franchise: 'purple' };
const SEV_VARIANT = { low: 'success', medium: 'warning', high: 'danger', critical: 'danger' };

const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div
            className="rounded-xl px-3 py-2 text-xs shadow-xl"
            style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)' }}
        >
            <p className="mb-1 font-medium" style={{ color: 'var(--text-muted)' }}>{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color || 'var(--text-primary)' }}>
                    {p.name}: <strong>{fmt(p.value)}</strong>
                </p>
            ))}
        </div>
    );
};

const DeltaBadge = ({ percent }) => {
    if (percent == null || Number.isNaN(percent)) return null;
    const up = percent >= 0;
    const Icon = up ? TrendingUp : TrendingDown;
    return (
        <span
            className="inline-flex items-center gap-0.5 text-xs font-bold ml-1"
            style={{ color: up ? 'var(--color-success)' : 'var(--color-error)' }}
        >
            <Icon size={11} />
            {up ? '+' : ''}{Number(percent).toFixed(0)}%
        </span>
    );
};

const KpiStatCard = ({ kpi, icon, color = 'primary' }) => (
    <StatCard
        label={kpi.label}
        value={
            <span className="inline-flex items-center flex-wrap gap-0.5">
                {kpi.displayValue ?? String(kpi.value)}
                <DeltaBadge percent={kpi.deltaPercent} />
            </span>
        }
        icon={icon}
        color={color}
    />
);

// --- Tab: Overview -----------------------------------------------------------
const OverviewTab = ({ dashboard, isLoading }) => {
    const [showFinancials, setShowFinancials] = useState(false);
    const sf = (v) => (showFinancials ? v : '••••••');

    const mrrByTier = (dashboard?.mrrByTier ?? []).map((p) => ({
        tier: TIER_LABELS[p.tier?.toLowerCase()] ?? p.tier,
        mrr: Number(p.mrr) || 0,
    }));

    const realtime = dashboard?.realtime;
    const kpis = dashboard?.kpis ?? [];

    const kpiIcon = (label) => {
        if (label?.includes('Churn')) return <XCircle size={18} />;
        if (label?.includes('Error')) return <AlertCircle size={18} />;
        if (label?.includes('New')) return <Users size={18} />;
        return <Building2 size={18} />;
    };

    const kpiColor = (label) => {
        if (label?.includes('Churn') || label?.includes('Error')) return 'danger';
        if (label?.includes('New')) return 'success';
        return 'primary';
    };

    return (
        <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Active Tenants"
                    value={isLoading ? '—' : (dashboard?.activeTenants ?? '—')}
                    icon={<Building2 size={18} />}
                    color="primary"
                />
                <StatCard
                    label="MRR"
                    value={isLoading ? '—' : sf(fmt(dashboard?.mrr ?? 0))}
                    icon={<DollarSign size={18} />}
                    color="success"
                />
                <StatCard
                    label="ARR (Projected)"
                    value={isLoading ? '—' : sf(fmt(dashboard?.arr ?? 0))}
                    icon={<TrendingUp size={18} />}
                    color="info"
                />
                <StatCard
                    label="Active Sessions"
                    value={isLoading ? '—' : (dashboard?.activeSessions ?? '—')}
                    icon={<Activity size={18} />}
                    color="accent"
                />
                {kpis.map((kpi) => (
                    <KpiStatCard
                        key={kpi.label}
                        kpi={kpi}
                        icon={kpiIcon(kpi.label)}
                        color={kpiColor(kpi.label)}
                    />
                ))}
            </div>

            <Card>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>
                            MRR by Subscription Tier
                        </h2>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            Current MRR breakdown by tier
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowFinancials((v) => !v)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                        style={{
                            background: 'var(--surface-raised)',
                            color: 'var(--text-muted)',
                            border: '1px solid var(--surface-border)',
                        }}
                    >
                        {showFinancials ? <EyeOff size={13} /> : <Eye size={13} />}
                        {showFinancials ? 'Hide' : 'Show'} Financials
                    </button>
                </div>
                {mrrByTier.length === 0 ? (
                    <p className="py-12 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                        {isLoading ? 'Loading chart…' : 'No MRR data available.'}
                    </p>
                ) : (
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={mrrByTier}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
                            <XAxis
                                dataKey="tier"
                                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(v) => `P${(v / 1000).toFixed(0)}k`}
                            />
                            <Tooltip content={<ChartTooltip />} />
                            <Bar dataKey="mrr" name="MRR" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </Card>

            <Card>
                <div className="flex items-center gap-2 mb-4">
                    <Zap size={15} style={{ color: 'var(--color-primary)' }} />
                    <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Realtime Metrics</h2>
                </div>
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                    <div className="px-4 py-3 rounded-xl" style={{ background: 'var(--surface-raised)' }}>
                        <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                            Requests Today
                        </p>
                        <p className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
                            {isLoading ? '—' : (realtime?.totalRequestsToday ?? 0).toLocaleString()}
                        </p>
                    </div>
                    <div className="px-4 py-3 rounded-xl" style={{ background: 'var(--surface-raised)' }}>
                        <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                            Avg Response Time
                        </p>
                        <p className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
                            {isLoading
                                ? '—'
                                : realtime?.averageResponseTimeMs != null
                                    ? `${realtime.averageResponseTimeMs.toFixed(0)}ms`
                                    : '—'}
                        </p>
                    </div>
                </div>
                {(realtime?.topTenantsByOrdersToday ?? []).length > 0 && (
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                            Top Tenants by Orders Today
                        </p>
                        <div className="space-y-2">
                            {realtime.topTenantsByOrdersToday.map((t) => (
                                <div
                                    key={t.tenantId}
                                    className="flex items-center justify-between px-3 py-2 rounded-xl"
                                    style={{ background: 'var(--surface-raised)' }}
                                >
                                    <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                                        {t.businessName}
                                    </span>
                                    <Badge variant="info" size="xs">{t.orderCount} orders</Badge>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
};

// --- Tenant detail modal -----------------------------------------------------
const TenantDetailModal = ({ tenantId, open, onClose, onImpersonate }) => {
    const { data: detail, isLoading } = useSuperAdminTenantDetail(tenantId, open);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)' }}>
            <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto relative">
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1 rounded-lg hover:opacity-80"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label="Close"
                >
                    <X size={18} />
                </button>
                {isLoading ? (
                    <p className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>Loading…</p>
                ) : detail ? (
                    <div className="space-y-4 pr-6">
                        <div>
                            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                                {detail.businessName}
                            </h2>
                            <p className="text-sm font-mono" style={{ color: 'var(--text-muted)' }}>{detail.slug}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                                <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Owner</p>
                                <p style={{ color: 'var(--text-primary)' }}>{detail.ownerName}</p>
                                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{detail.ownerEmail}</p>
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Subscription</p>
                                <Badge variant={TIER_VARIANT[detail.subscriptionTier?.toLowerCase()] ?? 'default'} size="xs" className="capitalize">
                                    {detail.subscriptionTier}
                                </Badge>
                                <p className="text-xs mt-1 capitalize" style={{ color: 'var(--text-muted)' }}>{detail.subscriptionStatus}</p>
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>First Joined</p>
                                <p style={{ color: 'var(--text-primary)' }}>{detail.firstJoinedDate ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Last Login</p>
                                <p style={{ color: 'var(--text-primary)' }}>{detail.lastLoginDate ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Employees</p>
                                <p style={{ color: 'var(--text-primary)' }}>{detail.employeeCount}</p>
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Products</p>
                                <p style={{ color: 'var(--text-primary)' }}>{detail.productCount}</p>
                            </div>
                        </div>
                        {detail.databaseSizeBytes != null && (
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                Database: {fmtBytes(detail.databaseSizeBytes)}
                            </p>
                        )}
                        <div className="flex gap-2 pt-2">
                            <Button
                                variant="primary"
                                size="sm"
                                leftIcon={<LogIn size={14} />}
                                onClick={() => onImpersonate({ id: detail.tenantId, name: detail.businessName })}
                            >
                                Impersonate
                            </Button>
                            <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
                        </div>
                    </div>
                ) : (
                    <p className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>Tenant not found.</p>
                )}
            </Card>
        </div>
    );
};

// --- Tab: Tenants ------------------------------------------------------------
const TenantsTab = ({ onImpersonate }) => {
    const [search, setSearch] = useState('');
    const [tierFilter, setTierFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [modalTenantId, setModalTenantId] = useState(null);
    const pageSize = 10;

    const { data, isLoading } = useSuperAdminTenants({ page, pageSize });
    const items = data?.items ?? [];
    const totalCount = data?.totalCount ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    const filtered = items.filter((t) => {
        const q = search.toLowerCase();
        const matchSearch =
            !q ||
            t.name?.toLowerCase().includes(q) ||
            t.slug?.toLowerCase().includes(q);
        const matchTier = tierFilter === 'all' || t.tier?.toLowerCase() === tierFilter;
        return matchSearch && matchTier;
    });

    const statusColor = (status) => {
        const s = (status ?? '').toLowerCase();
        if (s === 'active' || s === 'trial') return 'var(--color-success)';
        if (s === 'overdue' || s === 'pastdue' || s === 'suspended') return 'var(--color-error)';
        return 'var(--text-muted)';
    };

    return (
        <div className="space-y-4">
            <CollapsibleFilters
                label="Tier"
                leading={
                    <div className="relative">
                        <Search
                            size={14}
                            className="absolute left-3 top-1/2 -translate-y-1/2"
                            style={{ color: 'var(--text-muted)' }}
                        />
                        <input
                            type="text"
                            placeholder="Search by name or slug…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none"
                            style={{
                                background: 'var(--surface-raised)',
                                border: '1px solid var(--surface-border)',
                                color: 'var(--text-primary)',
                            }}
                        />
                    </div>
                }
            >
                <div className="flex items-center gap-2 flex-wrap">
                    {['all', 'popup', 'lokal', 'franchise'].map((tier) => (
                        <button
                            key={tier}
                            type="button"
                            onClick={() => setTierFilter(tier)}
                            className={clsx(
                                'px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all',
                                tierFilter === tier ? 'text-white' : '',
                            )}
                            style={{
                                background: tierFilter === tier ? 'var(--color-primary)' : 'var(--surface-raised)',
                                color: tierFilter === tier ? 'white' : 'var(--text-muted)',
                            }}
                        >
                            {tier === 'all' ? 'All Tiers' : tier}
                        </button>
                    ))}
                </div>
            </CollapsibleFilters>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                                <th className="text-left pb-3 font-medium">Cafe</th>
                                <th className="text-left pb-3 font-medium">Tier</th>
                                <th className="text-left pb-3 font-medium hidden md:table-cell">First Joined</th>
                                <th className="text-right pb-3 font-medium">Status</th>
                                <th className="text-right pb-3 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y" style={{ borderColor: 'var(--surface-border)' }}>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                                        Loading tenants…
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                                        No tenants found.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((t) => (
                                    <tr key={t.tenantId} className="hover:opacity-80">
                                        <td className="py-3">
                                            <div>
                                                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                                                    {t.name}
                                                </span>
                                                <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{t.slug}</p>
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <Badge
                                                variant={TIER_VARIANT[t.tier?.toLowerCase()] ?? 'default'}
                                                size="xs"
                                                className="capitalize"
                                            >
                                                {t.tier}
                                            </Badge>
                                        </td>
                                        <td className="py-3 hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>
                                            {t.firstJoinedDate ?? '—'}
                                        </td>
                                        <td className="py-3 text-right">
                                            <span className="text-xs font-medium capitalize" style={{ color: statusColor(t.status) }}>
                                                {t.status}
                                            </span>
                                        </td>
                                        <td className="py-3 text-right">
                                            <Button
                                                variant="ghost"
                                                size="xs"
                                                onClick={() => setModalTenantId(t.tenantId)}
                                                leftIcon={<Eye size={10} />}
                                            >
                                                View
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t" style={{ borderColor: 'var(--surface-border)' }}>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Page {page} of {totalPages} · {totalCount} total
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="xs"
                            disabled={page <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="xs"
                            disabled={page >= totalPages}
                            onClick={() => setPage((p) => p + 1)}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </Card>

            <TenantDetailModal
                tenantId={modalTenantId}
                open={!!modalTenantId}
                onClose={() => setModalTenantId(null)}
                onImpersonate={onImpersonate}
            />
        </div>
    );
};

// --- Tab: Subscriptions ------------------------------------------------------
const SubscriptionsTab = () => {
    const { data, isLoading } = useSuperAdminSubscriptions();
    const items = data?.items ?? [];

    const exportSubscriptions = () => {
        downloadCsv(
            `brewtracks-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`,
            ['Tenant', 'Tier', 'MRR', 'Renewal', 'Payment Method', 'Status'],
            items.map((sub) => [
                sub.businessName,
                sub.tier,
                sub.mrr,
                sub.renewalDate ?? '',
                sub.paymentMethod ?? '',
                sub.status,
            ]),
        );
    };

    const statusStyle = (status) => {
        const s = (status ?? '').toLowerCase();
        const active = s === 'active' || s === 'trial';
        return {
            background: active ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
            color: active ? 'var(--color-success)' : 'var(--color-error)',
        };
    };

    return (
        <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Total MRR"
                    value={isLoading ? '—' : fmt(data?.totalMrr ?? 0)}
                    icon={<DollarSign size={18} />}
                    color="success"
                />
                <StatCard
                    label="ARR Projected"
                    value={isLoading ? '—' : fmt(data?.arr ?? 0)}
                    icon={<TrendingUp size={18} />}
                    color="info"
                />
                <StatCard
                    label="Overdue Accounts"
                    value={isLoading ? '—' : (data?.overdueCount ?? 0)}
                    icon={<AlertTriangle size={18} />}
                    color="danger"
                />
                <StatCard
                    label="Avg MRR/Tenant"
                    value={isLoading ? '—' : fmt(data?.avgMrrPerTenant ?? 0)}
                    icon={<BarChart3 size={18} />}
                    color="primary"
                />
            </div>

            <Card>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Active Subscriptions</h2>
                    <Button variant="outline" size="xs" leftIcon={<Download size={12} />} onClick={exportSubscriptions}>Export CSV</Button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                                <th className="text-left pb-3">Tenant</th>
                                <th className="text-left pb-3">Tier</th>
                                <th className="text-right pb-3">MRR</th>
                                <th className="text-left pb-3 hidden md:table-cell">Renewal</th>
                                <th className="text-left pb-3 hidden md:table-cell">Payment</th>
                                <th className="text-right pb-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y" style={{ borderColor: 'var(--surface-border)' }}>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                                        Loading subscriptions…
                                    </td>
                                </tr>
                            ) : items.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                                        No subscriptions found.
                                    </td>
                                </tr>
                            ) : (
                                items.map((sub) => (
                                    <tr key={sub.tenantId} className="hover:opacity-80">
                                        <td className="py-3 font-medium" style={{ color: 'var(--text-primary)' }}>
                                            {sub.businessName}
                                        </td>
                                        <td className="py-3">
                                            <Badge
                                                variant={TIER_VARIANT[sub.tier?.toLowerCase()] ?? 'default'}
                                                size="xs"
                                                className="capitalize"
                                            >
                                                {sub.tier}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-right font-bold" style={{ color: 'var(--color-success)' }}>
                                            {fmt(sub.mrr)}
                                        </td>
                                        <td className="py-3 hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>
                                            {sub.renewalDate}
                                        </td>
                                        <td className="py-3 hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>
                                            {sub.paymentMethod ?? '—'}
                                        </td>
                                        <td className="py-3 text-right">
                                            <span className="text-xs font-bold px-2 py-1 rounded-lg capitalize" style={statusStyle(sub.status)}>
                                                {sub.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

// --- Tab: Audit & Security ---------------------------------------------------
const AuditTab = ({ dateRange }) => {
    const [viewScope, setViewScope] = useState('saas');
    const [search, setSearch] = useState('');

    const { data: tenantList } = useSuperAdminTenants({ page: 1, pageSize: 100 });
    const auditTenantId = viewScope === 'saas' ? null : Number(viewScope);
    const { data: logs, isLoading } = useSuperAdminAuditLogs(dateRange, auditTenantId);

    const entries = Array.isArray(logs) ? logs : [];

    const filtered = entries.filter((log) => {
        const s = search.toLowerCase();
        if (!s) return true;
        return (
            log.actorName?.toLowerCase().includes(s) ||
            log.action?.toLowerCase().includes(s) ||
            log.details?.toLowerCase().includes(s) ||
            log.severity?.toLowerCase().includes(s)
        );
    });

    const tenantOptions = tenantList?.items ?? [];

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    View Scope
                </span>
                <select
                    value={viewScope}
                    onChange={(e) => setViewScope(e.target.value)}
                    className="px-3 py-2 rounded-xl text-sm font-medium outline-none"
                    style={{
                        background: 'var(--surface-raised)',
                        border: '1px solid var(--surface-border)',
                        color: 'var(--text-primary)',
                    }}
                >
                    <option value="saas">SaaS Global</option>
                    {tenantOptions.map((t) => (
                        <option key={t.tenantId} value={String(t.tenantId)}>
                            {t.name}
                        </option>
                    ))}
                </select>
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                    <Search
                        size={13}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2"
                        style={{ color: 'var(--text-muted)' }}
                    />
                    <input
                        type="text"
                        placeholder="Search audit logs…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-7 pr-3 py-1.5 rounded-lg text-xs outline-none"
                        style={{
                            background: 'var(--surface-raised)',
                            border: '1px solid var(--surface-border)',
                            color: 'var(--text-primary)',
                        }}
                    />
                </div>
            </div>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--surface-border)' }}>
                                <th className="text-left pb-3 whitespace-nowrap">Timestamp</th>
                                <th className="text-left pb-3">Action</th>
                                <th className="text-left pb-3">Actor</th>
                                <th className="text-left pb-3 hidden md:table-cell">IP</th>
                                <th className="text-left pb-3 hidden lg:table-cell">Details</th>
                                <th className="text-left pb-3">Severity</th>
                                <th className="text-left pb-3">Result</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y" style={{ borderColor: 'var(--surface-border-soft)' }}>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                                        Loading audit logs…
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                                        No audit events match.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((log) => (
                                    <tr key={log.id} className="hover:opacity-80">
                                        <td className="py-2.5 pr-4 text-xs font-mono whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                                            {fmtTs(log.timestamp)}
                                        </td>
                                        <td className="py-2.5 pr-4 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                                            {log.action}
                                        </td>
                                        <td className="py-2.5 pr-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                                            {log.actorName}
                                        </td>
                                        <td className="py-2.5 pr-4 text-xs font-mono hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>
                                            {log.ipAddress}
                                        </td>
                                        <td
                                            className="py-2.5 pr-4 text-xs max-w-xs truncate hidden lg:table-cell"
                                            style={{ color: 'var(--text-secondary)' }}
                                            title={log.details}
                                        >
                                            {log.details}
                                        </td>
                                        <td className="py-2.5">
                                            <Badge variant={SEV_VARIANT[log.severity?.toLowerCase()] ?? 'default'} size="xs">
                                                {log.severity?.toUpperCase()}
                                            </Badge>
                                        </td>
                                        <td className="py-2.5">
                                            {log.isSuccess ? (
                                                <CheckCircle2 size={14} style={{ color: 'var(--color-success)' }} />
                                            ) : (
                                                <XCircle size={14} style={{ color: 'var(--color-error)' }} />
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

// --- Tab: System -------------------------------------------------------------
const SystemTab = () => {
    const { data: health, isLoading } = useSuperAdminSystemHealth();

    const metrics = [
        { label: 'Process Uptime', value: health?.uptimeDisplay },
        { label: 'Total Tenants', value: health?.totalTenants?.toLocaleString() },
        { label: 'API Requests Today', value: health?.totalApiRequestsToday?.toLocaleString() },
        {
            label: 'Avg API Response',
            value: health?.averageApiResponseTimeMs != null ? `${health.averageApiResponseTimeMs.toFixed(0)}ms` : '—',
        },
        { label: 'SaaS Database', value: health ? fmtBytes(health.saasDatabaseBytes) : '—' },
        { label: 'Tenant Databases (total)', value: health ? fmtBytes(health.totalTenantDatabaseBytes) : '—' },
        { label: 'Memory Usage', value: health ? fmtBytes(health.memoryUsageBytes) : '—' },
    ];

    const config = health?.platformConfiguration ?? [];

    return (
        <div className="space-y-5">
            <div className="grid lg:grid-cols-2 gap-5">
                <Card>
                    <div className="flex items-center gap-2 mb-4">
                        <Server size={15} style={{ color: 'var(--color-success)' }} />
                        <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>System Health</h2>
                        <span className="ml-auto flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-success)' }}>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Live
                        </span>
                    </div>
                    <div className="space-y-2.5">
                        {isLoading ? (
                            <p className="text-sm py-4 text-center" style={{ color: 'var(--text-muted)' }}>Loading…</p>
                        ) : (
                            metrics.map((item) => (
                                <div
                                    key={item.label}
                                    className="flex items-center justify-between px-3 py-2 rounded-xl"
                                    style={{ background: 'var(--surface-raised)' }}
                                >
                                    <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                                    <span className="text-xs font-bold" style={{ color: 'var(--color-success)' }}>
                                        {item.value ?? '—'}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card>
                    <div className="flex items-center gap-2 mb-4">
                        <Settings size={15} style={{ color: 'var(--color-primary)' }} />
                        <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Platform Configuration</h2>
                    </div>
                    <div className="space-y-3">
                        {isLoading ? (
                            <p className="text-sm py-4 text-center" style={{ color: 'var(--text-muted)' }}>Loading…</p>
                        ) : config.length === 0 ? (
                            <p className="text-sm py-4 text-center" style={{ color: 'var(--text-muted)' }}>No configuration data.</p>
                        ) : (
                            config.map((cfg) => (
                                <div key={cfg.label} className="flex items-center justify-between">
                                    <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{cfg.label}</span>
                                    <span
                                        className="text-xs font-bold px-2 py-0.5 rounded-lg"
                                        style={{
                                            background: cfg.isHealthy ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                                            color: cfg.isHealthy ? 'var(--color-success)' : 'var(--color-error)',
                                        }}
                                    >
                                        {cfg.value}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};

// --- Main Page ---------------------------------------------------------------
export const SuperAdminPage = () => {
    const { currentRole, switchRole } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();

    const [dateRange, setDateRange] = useState({
        start: startOfMonth(new Date()),
        end: endOfMonth(new Date()),
    });
    const [compare, setCompare] = useState(false);

    const { data: activeTenantCount } = useSuperAdminActiveTenantCount();
    const { data: dashboard, isLoading: dashboardLoading } = useSuperAdminDashboard(dateRange, compare);

    if (currentRole !== SYSTEM_ROLES.SUPERADMIN) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <Shield size={48} className="mb-4" style={{ color: 'var(--color-error)' }} />
                <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Access Denied</h2>
                <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                    This area is restricted to SuperAdmin only.
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Use the Demo Mode panel to switch to SuperAdmin role.
                </p>
            </div>
        );
    }

    const handleImpersonate = (tenant) => {
        switchRole(SYSTEM_ROLES.TENANT_OWNER);
        navigate('/app/dashboard');
    };

    const path = location.pathname;
    const isSystemRoute = path.includes('/system');
    const showDateRange = !isSystemRoute;

    const renderContent = () => {
        if (path.includes('/tenants')) return <TenantsTab onImpersonate={handleImpersonate} />;
        if (path.includes('/subscriptions')) return <SubscriptionsTab />;
        if (path.includes('/audit')) return <AuditTab dateRange={dateRange} />;
        if (path.includes('/system')) return <SystemTab />;
        return <OverviewTab dashboard={dashboard} isLoading={dashboardLoading} />;
    };

    const pageTitle = () => {
        if (path.includes('/tenants')) return 'Tenant Management';
        if (path.includes('/subscriptions')) return 'Subscriptions';
        if (path.includes('/audit')) return 'Audit & Security';
        if (path.includes('/system')) return 'System Health';
        return 'Overview Dashboard';
    };

    const tenantCountLabel =
        activeTenantCount != null
            ? `${activeTenantCount} active tenant${activeTenantCount === 1 ? '' : 's'}`
            : '—';

    return (
        <div className="space-y-5 page-enter">
            <div
                className="relative rounded-2xl overflow-hidden p-5"
                style={{ background: 'linear-gradient(135deg, #3B1F0E 0%, #5c3010 100%)' }}
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Shield size={15} className="text-amber-400" />
                            <span className="text-xs font-bold text-amber-400/80 uppercase tracking-wider">
                                Global SaaS Control
                            </span>
                        </div>
                        <h1 className="text-2xl font-black text-white">BrewTracks SuperAdmin</h1>
                        <p className="text-amber-100/50 text-sm mt-1">{pageTitle()}</p>
                    </div>
                    <div className="text-right">
                        <Badge variant="purple" size="md">SuperAdmin</Badge>
                        <p className="text-amber-100/40 text-xs mt-1">{tenantCountLabel}</p>
                    </div>
                </div>
            </div>

            {showDateRange && (
                <DashboardDateRange
                    onChange={(range, compareEnabled) => {
                        setDateRange({ start: range.start, end: range.end });
                        setCompare(!!compareEnabled);
                    }}
                />
            )}

            {renderContent()}
        </div>
    );
};
