// â”€â”€â”€ Archive Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Displays all soft-deleted records across all modules.
// Tenant owners and managers can restore or permanently delete records.

import { useState, useMemo } from 'react';
import {
    Archive, RotateCcw, Trash2, Search,
    Coffee, Package, Users, Truck, ShoppingCart,
    AlertTriangle, RefreshCw, Loader2,
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAuthStore, SYSTEM_ROLES } from '../../../store/useAuthStore';
import { useArchivedItems, useRestoreItem, usePurgeItem } from '../../../hooks/useApi';

// â”€â”€â”€ Entity type â†’ module mapping â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const TYPE_TO_MODULE = {
    Product: 'products',
    Ingredient: 'inventory',
    Employee: 'payroll',
    User: 'users',
    PurchaseOrder: 'procurement',
    Order: 'pos',
    Supplier: 'procurement',
    Discount: 'settings',
};

const MODULE_COLORS = {
    products: { bg: 'bg-amber-500/10', text: 'text-amber-600', icon: Coffee },
    inventory: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', icon: Package },
    payroll: { bg: 'bg-blue-500/10', text: 'text-blue-600', icon: Users },
    users: { bg: 'bg-purple-500/10', text: 'text-purple-600', icon: Users },
    procurement: { bg: 'bg-orange-500/10', text: 'text-orange-600', icon: Truck },
    pos: { bg: 'bg-rose-500/10', text: 'text-rose-600', icon: ShoppingCart },
    settings: { bg: 'bg-slate-500/10', text: 'text-slate-600', icon: Archive },
};

const ALL_TYPES = ['All', 'Product', 'Ingredient', 'Employee', 'User', 'PurchaseOrder', 'Order', 'Supplier', 'Discount'];

const fmtDate = (dt) => {
    if (!dt) return '—';
    try { return new Date(dt).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' }); }
    catch { return dt; }
};

export const ArchivePage = () => {
    const { currentRole } = useAuthStore();
    const canManage = [SYSTEM_ROLES.SUPERADMIN, SYSTEM_ROLES.TENANT_OWNER, SYSTEM_ROLES.MANAGER].includes(currentRole);

    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('All');
    const [confirmDelete, setConfirmDelete] = useState(null);

    const { data, isLoading, isError, refetch } = useArchivedItems({
        entityType: typeFilter !== 'All' ? typeFilter : undefined,
        pageSize: 100,
    });

    const restore = useRestoreItem();
    const purge = usePurgeItem();

    const items = useMemo(() => {
        const raw = Array.isArray(data) ? data : (data?.items ?? []);
        if (!search) return raw;
        const q = search.toLowerCase();
        return raw.filter(r =>
            r.displayName?.toLowerCase().includes(q) ||
            r.reference?.toLowerCase().includes(q) ||
            r.deletedBy?.toLowerCase().includes(q)
        );
    }, [data, search]);

    const byType = useMemo(() => {
        const all = Array.isArray(data) ? data : (data?.items ?? []);
        return all.reduce((acc, r) => { acc[r.entityType] = (acc[r.entityType] || 0) + 1; return acc; }, {});
    }, [data]);

    const handleRestore = (record) => {
        restore.mutate({ entityType: record.entityType, entityId: record.entityId });
    };

    const handleDeleteConfirm = () => {
        if (!confirmDelete) return;
        purge.mutate(
            { entityType: confirmDelete.entityType, entityId: confirmDelete.entityId },
            { onSuccess: () => setConfirmDelete(null) }
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--color-warning-subtle)' }}>
                            <Archive className="w-5 h-5" style={{ color: 'var(--color-warning)' }} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Archive</h1>
                            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Soft-deleted records across all modules</p>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg" style={{ background: 'var(--surface-raised)', color: 'var(--text-muted)' }}>
                        <Archive className="w-4 h-4" />
                        <span>{items.length} archived record{items.length !== 1 ? 's' : ''}</span>
                    </div>
                    <button onClick={() => refetch()} className="p-2 rounded-lg hover:opacity-80 transition-opacity" style={{ background: 'var(--surface-raised)', color: 'var(--text-muted)' }} title="Refresh">
                        <RefreshCw className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Stats row */}
            {Object.keys(byType).length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                    {Object.entries(byType).map(([type, count]) => {
                        const module = TYPE_TO_MODULE[type] ?? 'settings';
                        const mc = MODULE_COLORS[module] ?? MODULE_COLORS.settings;
                        const Icon = mc.icon;
                        return (
                            <button
                                key={type}
                                onClick={() => setTypeFilter(t => t === type ? 'All' : type)}
                                className={clsx(
                                    'rounded-xl p-3 text-left transition-all border cursor-pointer',
                                    typeFilter === type ? 'ring-2 ring-amber-500' : 'hover:opacity-90'
                                )}
                                style={{ background: 'var(--surface-raised)', borderColor: 'var(--border-default)' }}
                            >
                                <div className={clsx('w-7 h-7 rounded-lg flex items-center justify-center mb-1.5', mc.bg)}>
                                    <Icon className={clsx('w-4 h-4', mc.text)} />
                                </div>
                                <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{count}</div>
                                <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{type}</div>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search archived records..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-lg text-sm border outline-none focus:ring-2 focus:ring-amber-500/50"
                        style={{ background: 'var(--surface-raised)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                    />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {ALL_TYPES.map(t => (
                        <button
                            key={t}
                            onClick={() => setTypeFilter(t)}
                            className={clsx(
                                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                                typeFilter === t
                                    ? 'border-amber-500 bg-amber-500/10 text-amber-600'
                                    : 'hover:opacity-80'
                            )}
                            style={typeFilter !== t ? { background: 'var(--surface-raised)', borderColor: 'var(--border-default)', color: 'var(--text-muted)' } : {}}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Records table */}
            <div className="rounded-2xl border overflow-hidden" style={{ background: 'var(--surface-raised)', borderColor: 'var(--border-default)' }}>
                {isLoading ? (
                    <div className="py-20 text-center flex flex-col items-center gap-3">
                        <Loader2 className="w-8 h-8 animate-spin opacity-40" style={{ color: 'var(--text-muted)' }} />
                        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading archived records...</p>
                    </div>
                ) : isError ? (
                    <div className="py-20 text-center">
                        <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400 opacity-60" />
                        <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Failed to load archive</p>
                        <button onClick={() => refetch()} className="mt-3 text-sm font-medium text-amber-600 hover:underline">Retry</button>
                    </div>
                ) : items.length === 0 ? (
                    <div className="py-20 text-center">
                        <Archive className="w-12 h-12 mx-auto mb-3 opacity-20" style={{ color: 'var(--text-muted)' }} />
                        <p className="font-medium" style={{ color: 'var(--text-primary)' }}>No archived records found</p>
                        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Try adjusting your search or filter.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b" style={{ borderColor: 'var(--border-default)', background: 'var(--surface-base)' }}>
                                    <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--text-muted)' }}>Record</th>
                                    <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--text-muted)' }}>Type</th>
                                    <th className="px-4 py-3 text-left font-semibold hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>Reference</th>
                                    <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>Archived By</th>
                                    <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>Date Archived</th>
                                    {canManage && (
                                        <th className="px-4 py-3 text-right font-semibold" style={{ color: 'var(--text-muted)' }}>Actions</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
                                {items.map((record) => {
                                    const module = TYPE_TO_MODULE[record.entityType] ?? 'settings';
                                    const mc = MODULE_COLORS[module] ?? MODULE_COLORS.settings;
                                    const Icon = mc.icon;
                                    const key = `${record.entityType}-${record.entityId}`;
                                    return (
                                        <tr key={key} className="transition-colors hover:opacity-90" style={{ borderColor: 'var(--border-default)' }}>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', mc.bg)}>
                                                        <Icon className={clsx('w-4 h-4', mc.text)} />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium" style={{ color: 'var(--text-primary)' }}>{record.displayName}</div>
                                                        <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>ID: {record.entityId}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium', mc.bg, mc.text)}>
                                                    {record.entityType}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 hidden md:table-cell max-w-[200px]">
                                                <span className="text-sm truncate" style={{ color: 'var(--text-secondary)' }}>{record.reference ?? '—'}</span>
                                            </td>
                                            <td className="px-4 py-3.5 hidden lg:table-cell">
                                                <span style={{ color: 'var(--text-secondary)' }}>{record.deletedBy ?? '—'}</span>
                                            </td>
                                            <td className="px-4 py-3.5 hidden lg:table-cell">
                                                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{fmtDate(record.deletedAt)}</span>
                                            </td>
                                            {canManage && (
                                                <td className="px-4 py-3.5 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => handleRestore(record)}
                                                            disabled={restore.isPending}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all hover:opacity-80 disabled:opacity-50"
                                                            style={{ borderColor: 'var(--color-success)', color: 'var(--color-success)', background: 'var(--color-success-subtle)' }}
                                                        >
                                                            <RotateCcw className="w-3.5 h-3.5" />
                                                            Restore
                                                        </button>
                                                        <button
                                                            onClick={() => setConfirmDelete(record)}
                                                            disabled={purge.isPending}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all hover:opacity-80 disabled:opacity-50"
                                                            style={{ borderColor: 'var(--color-error)', color: 'var(--color-error)', background: 'var(--color-error-subtle)' }}
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Footer */}
                {!isLoading && items.length > 0 && (
                    <div className="px-4 py-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
                        <span>Showing {items.length} archived record{items.length !== 1 ? 's' : ''}</span>
                        <span className="flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            Permanent deletion cannot be undone
                        </span>
                    </div>
                )}
            </div>

            {/* Confirm permanent delete modal */}
            {confirmDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-sm rounded-2xl p-6 shadow-2xl" style={{ background: 'var(--surface-raised)' }}>
                        <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--color-error-subtle)' }}>
                            <Trash2 className="w-6 h-6" style={{ color: 'var(--color-error)' }} />
                        </div>
                        <h3 className="text-lg font-bold text-center mb-2" style={{ color: 'var(--text-primary)' }}>Delete Permanently?</h3>
                        <p className="text-sm text-center mb-1" style={{ color: 'var(--text-secondary)' }}>
                            This will permanently delete:
                        </p>
                        <p className="text-sm font-semibold text-center mb-4" style={{ color: 'var(--text-primary)' }}>
                            "{confirmDelete.displayName}"
                        </p>
                        <p className="text-xs text-center mb-6" style={{ color: 'var(--text-muted)' }}>
                            This action cannot be undone. All related data will be lost.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setConfirmDelete(null)}
                                className="flex-1 py-2.5 rounded-xl font-medium text-sm border transition-all hover:opacity-80"
                                style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)', background: 'var(--surface-base)' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteConfirm}
                                disabled={purge.isPending}
                                className="flex-1 py-2.5 rounded-xl font-medium text-sm transition-all hover:opacity-90 disabled:opacity-60"
                                style={{ background: 'var(--color-error)', color: '#fff' }}
                            >
                                {purge.isPending ? 'Deleting...' : 'Delete Forever'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


