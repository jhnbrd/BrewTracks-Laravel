// ─── Audit Log Page ───────────────────────────────────────────────────────
// FULLY ISOLATED: Security Audit Logs vs System Audit Logs.
// Security: auth events, permission violations, manager overrides.
// System: CRUD, orders, inventory events.

import { useMemo, useState } from 'react';
import { useAuditSecurity, useAuditSystem } from '../../../hooks/useApi';
import { useRealtimeInvalidation } from '../../../hooks/useRealtimeInvalidation';
import { SectionHeader, TabBar, SearchInput, Badge, Button, Card } from '../../../components/ui/index';
import { CollapsibleFilters } from '../../../components/shared/CollapsibleFilters';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { SidePanel } from '../../../components/ui/SidePanel';
import { downloadCsv } from '../../../utils/exportCsv';
import { Shield, Activity, AlertTriangle, Download, LogIn, XCircle, ShieldOff, CheckCircle, RefreshCw, UserX, ChevronUp as ChevronUpIcon, ChevronDown as ChevronDownIcon, Radio } from 'lucide-react';
import { clsx } from 'clsx';

const SEVERITY_CONFIG = {
    low: { variant: 'success', label: 'Low' },
    medium: { variant: 'warning', label: 'Medium' },
    high: { variant: 'danger', label: 'High' },
    critical: { variant: 'danger', label: 'CRITICAL' },
};

const SEC_TYPE_LABELS = {
    LOGIN_SUCCESS: { icon: LogIn, color: '#4ade80', label: 'Login Success' },
    LOGIN_FAILED: { icon: XCircle, color: '#f87171', label: 'Login Failed' },
    BRUTE_FORCE: { icon: AlertTriangle, color: '#f87171', label: 'Brute Force' },
    PERMISSION_DENIED: { icon: ShieldOff, color: '#fbbf24', label: 'Access Denied' },
    VOID_AUTHORIZED: { icon: CheckCircle, color: '#60a5fa', label: 'Manager Override' },
    ROLE_CHANGED: { icon: RefreshCw, color: '#a78bfa', label: 'Role Changed' },
    ROLE_SWITCHED: { icon: UserX, color: '#a78bfa', label: 'Role Switched' },
};

const SYS_ACTION_COLORS = {
    CREATE: '#4ade80',
    UPDATE: '#60a5fa',
    DELETE: '#f87171',
    ALERT: '#fbbf24',
    ERROR: '#f87171',
};

const formatTime = (ts) => {
    try {
        return new Date(ts).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
    } catch { return ts; }
};

export const AuditPage = () => {
    const { data: secData } = useAuditSecurity();
    const { data: sysData } = useAuditSystem();
    const securityLogs = (secData?.items ?? secData ?? []).map(l => ({
        id: l.logId ?? l.auditLogId ?? l.id,
        type: l.action ?? l.type ?? '',
        actor: l.actorName ?? l.actor ?? '',
        role: l.actorRole ?? l.role ?? '',
        target: l.entityType ?? l.targetEntity ?? l.target ?? '',
        detail: l.details ?? l.detail ?? l.description ?? '',
        severity: l.severity ?? 'low',
        timestamp: l.timestamp ?? l.createdAt ?? '',
        ip: l.ipAddress ?? l.ip ?? '',
    }));
    const systemLogs = (sysData?.items ?? sysData ?? []).map(l => ({
        id: l.logId ?? l.auditLogId ?? l.id,
        action: l.action ?? '',
        actor: l.actorName ?? l.actor ?? '',
        module: l.module ?? l.entityType ?? l.targetEntity ?? '',
        entityType: l.entityType ?? '',
        entityId: l.entityId ?? '',
        detail: l.details ?? l.detail ?? l.description ?? '',
        timestamp: l.timestamp ?? l.createdAt ?? '',
        ip: l.ipAddress ?? l.ip ?? '',
    }));
    const highAlerts = securityLogs.filter(l => l.severity === 'high' || l.severity === 'critical');
    const [tab, setTab] = useState('security');
    const [search, setSearch] = useState('');
    const [severityFilter, setSeverityFilter] = useState('all');
    const [moduleFilter, setModuleFilter] = useState('all');
    const [dateRange, setDateRange] = useState({ start: null, end: null });
    const [sortCol, setSortCol] = useState('timestamp');
    const [sortDir, setSortDir] = useState('desc');
    const [selectedLog, setSelectedLog] = useState(null);

    const auditRealtimeEvents = useMemo(() => ({
        NewSecurityEvent: [['audit', 'security'], ['audit', 'system']],
        NewAuditEvent: [['audit', 'security'], ['audit', 'system']],
    }), []);

    const { isLive } = useRealtimeInvalidation({
        hubPath: '/hubs/audit',
        eventsToInvalidate: auditRealtimeEvents,
    });

    const handleSort = (col) => {
        if (sortCol === col) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
        else { setSortCol(col); setSortDir('asc'); }
    };
    const SortIcon = ({ col }) => {
        if (sortCol !== col) return null;
        return sortDir === 'asc'
            ? <ChevronUpIcon size={11} className="inline ml-1 opacity-70" />
            : <ChevronDownIcon size={11} className="inline ml-1 opacity-70" />;
    };

    const highAlertsLen = highAlerts.length;

    const filterByDate = (ts) => {
        if (!dateRange.start || !dateRange.end) return true;
        const d = ts ? ts.slice(0, 10) : '';
        const from = dateRange.start.toISOString().slice(0, 10);
        const to = dateRange.end.toISOString().slice(0, 10);
        return d >= from && d <= to;
    };

    const filteredSecurity = securityLogs
        .filter((l) => {
            const s = search.toLowerCase();
            const matchSearch = !s
                || l.actor?.toLowerCase().includes(s)
                || l.detail?.toLowerCase().includes(s)
                || l.type?.toLowerCase().includes(s)
                || l.ip?.toLowerCase().includes(s);
            const matchSev = severityFilter === 'all' || l.severity === severityFilter;
            return matchSearch && matchSev && filterByDate(l.timestamp);
        })
        .sort((a, b) => {
            const av = sortCol === 'severity' ? Object.keys(SEVERITY_CONFIG).indexOf(a.severity) : a.timestamp;
            const bv = sortCol === 'severity' ? Object.keys(SEVERITY_CONFIG).indexOf(b.severity) : b.timestamp;
            return sortDir === 'asc' ? (av < bv ? -1 : av > bv ? 1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0);
        });

    const systemModules = ['all', ...new Set(systemLogs.map((l) => l.module))];
    const filteredSystem = systemLogs
        .filter((l) => {
            const s = search.toLowerCase();
            const matchSearch = !s
                || l.actor?.toLowerCase().includes(s)
                || l.detail?.toLowerCase().includes(s)
                || l.action?.toLowerCase().includes(s)
                || l.module?.toLowerCase().includes(s)
                || l.entityType?.toLowerCase().includes(s);
            const matchMod = moduleFilter === 'all' || l.module === moduleFilter;
            return matchSearch && matchMod && filterByDate(l.timestamp);
        })
        .sort((a, b) => {
            const av = a.timestamp;
            const bv = b.timestamp;
            return sortDir === 'asc' ? (av < bv ? -1 : 1) : (av > bv ? -1 : 1);
        });

    const secPag = usePagination(filteredSecurity);
    const sysPag = usePagination(filteredSystem);

    const exportAudit = () => {
        const date = new Date().toISOString().slice(0, 10);
        if (tab === 'security') {
            downloadCsv(
                `audit-security-${date}.csv`,
                ['Type', 'Actor', 'Role', 'Target', 'Detail', 'Severity', 'Timestamp'],
                filteredSecurity.map((l) => [l.type, l.actor, l.role, l.target, l.detail, l.severity, l.timestamp]),
            );
        } else {
            downloadCsv(
                `audit-system-${date}.csv`,
                ['Action', 'Actor', 'Module', 'Detail', 'Timestamp'],
                filteredSystem.map((l) => [l.action, l.actor, l.module, l.detail, l.timestamp]),
            );
        }
    };

    return (
        <div className="space-y-5 page-enter">
            <SectionHeader
                title="Audit Logs"
                subtitle="Isolated security and system event trails"
                actions={
                    <div className="flex items-center gap-2">
                        {isLive && (
                            <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full"
                                style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.3)' }}>
                                <Radio size={11} className="animate-pulse" /> LIVE
                            </span>
                        )}
                        <Button variant="outline" size="sm" leftIcon={<Download size={14} />} onClick={exportAudit}>Export CSV</Button>
                    </div>
                }
            />

            {/* High security alerts banner */}
            {highAlerts.length > 0 && (
                <div className="flex items-start gap-3 px-4 py-3 rounded-xl border"
                    style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.25)' }}>
                    <AlertTriangle size={18} className="text-red-400 mt-0.5 flex-shrink-0" />
                    <div>
                        <p className="text-sm font-bold text-red-400">
                            {highAlerts.length} High-Severity Security Alert{highAlerts.length > 1 ? 's' : ''} Detected
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                            {highAlerts[0]?.details}
                        </p>
                    </div>
                </div>
            )}

            <TabBar
                active={tab}
                onChange={setTab}
                tabs={[
                    { id: 'security', label: 'Security Audit Log', icon: Shield, badge: securityLogs.length },
                    { id: 'system', label: 'System Audit Log', icon: Activity, badge: systemLogs.length },
                ]}
            />

            {/* Date Range (shared for both tabs) */}
            <DashboardDateRange onChange={(r) => setDateRange({ start: r.start, end: r.end })} />

            {/* Security Log */}
            {tab === 'security' && (
                <div className="space-y-4">
                    <CollapsibleFilters
                        label="Severity"
                        leading={
                            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by user, event, IP..." className="w-full" />
                        }
                    >
                        <div className="flex gap-1.5 flex-wrap">
                            {['all', 'low', 'medium', 'high'].map((s) => (
                                <button key={s} onClick={() => setSeverityFilter(s)}
                                    className={clsx('px-3 py-2 rounded-xl text-xs font-bold capitalize transition-all border')}
                                    style={{
                                        background: severityFilter === s ? 'var(--color-primary)' : 'var(--surface-raised)',
                                        color: severityFilter === s ? '#fff' : 'var(--text-muted)',
                                        borderColor: severityFilter === s ? 'var(--color-primary)' : 'var(--surface-border)',
                                    }}>
                                    {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                                </button>
                            ))}
                        </div>
                    </CollapsibleFilters>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th className="sortable" onClick={() => handleSort('timestamp')}>Timestamp <SortIcon col="timestamp" /></th>
                                    <th>Event Type</th>
                                    <th>User</th>
                                    <th className="hidden md:table-cell">IP Address</th>
                                    <th className="hidden lg:table-cell">Details</th>
                                    <th className="sortable" onClick={() => handleSort('severity')}>Severity <SortIcon col="severity" /></th>
                                </tr>
                            </thead>
                            <tbody>
                                {secPag.paged.map((log) => {
                                    const typeInfo = SEC_TYPE_LABELS[log.type] ?? { icon: Shield, color: 'var(--text-muted)', label: log.type };
                                    const TypeIcon = typeInfo.icon;
                                    const sevCfg = SEVERITY_CONFIG[log.severity] ?? SEVERITY_CONFIG.low;
                                    return (
                                        <tr key={log.id} className="cursor-pointer" onClick={() => setSelectedLog({ ...log, _tab: 'security' })}>
                                            <td className="text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{formatTime(log.timestamp)}</td>
                                            <td>
                                                <span className="flex items-center gap-1.5 text-xs font-bold">
                                                    <TypeIcon size={13} style={{ color: typeInfo.color }} />
                                                    <span style={{ color: typeInfo.color }}>{typeInfo.label}</span>
                                                </span>
                                            </td>
                                            <td className="text-xs" style={{ color: 'var(--text-secondary)' }}>{log.user}</td>
                                            <td className="text-xs font-mono hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>{log.ip}</td>
                                            <td className="text-xs max-w-xs truncate hidden lg:table-cell" style={{ color: 'var(--text-secondary)' }} title={log.details}>{log.details}</td>
                                            <td><Badge variant={sevCfg.variant} size="xs">{sevCfg.label}</Badge></td>
                                        </tr>
                                    );
                                })}
                                {filteredSecurity.length === 0 && (
                                    <tr><td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>No security events found.</td></tr>
                                )}
                            </tbody>
                        </table>
                        {secPag.total > 0 && (
                            <div className="px-4 py-3">
                                <Pagination page={secPag.page} setPage={secPag.setPage} pageSize={secPag.pageSize} setPageSize={secPag.setPageSize} total={secPag.total} totalPages={secPag.totalPages} />
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* System Log */}
            {tab === 'system' && (
                <div className="space-y-4">
                    <CollapsibleFilters
                        label="Module"
                        leading={
                            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events..." className="w-full" />
                        }
                    >
                        <div className="flex gap-1.5 flex-wrap">
                            {systemModules.map((m) => (
                                <button key={m} onClick={() => setModuleFilter(m)}
                                    className="px-3 py-2 rounded-xl text-xs font-bold capitalize transition-all border"
                                    style={{
                                        background: moduleFilter === m ? 'var(--color-primary)' : 'var(--surface-raised)',
                                        color: moduleFilter === m ? '#fff' : 'var(--text-muted)',
                                        borderColor: moduleFilter === m ? 'var(--color-primary)' : 'var(--surface-border)',
                                    }}>
                                    {m}
                                </button>
                            ))}
                        </div>
                    </CollapsibleFilters>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th className="sortable" onClick={() => handleSort('timestamp')}>Timestamp <SortIcon col="timestamp" /></th>
                                    <th>Action</th>
                                    <th>Module</th>
                                    <th>Entity</th>
                                    <th>User</th>
                                    <th className="hidden lg:table-cell">Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sysPag.paged.map((log) => (
                                    <tr key={log.id ?? log.timestamp}>
                                        <td className="text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{formatTime(log.timestamp)}</td>
                                        <td>
                                            <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                                                style={{ background: (SYS_ACTION_COLORS[log.action] ?? '#94a3b8') + '20', color: SYS_ACTION_COLORS[log.action] ?? 'var(--text-muted)' }}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td><Badge variant="default" size="xs">{log.module}</Badge></td>
                                        <td className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                            {log.entityType}
                                            {log.entityId && <span className="font-mono ml-1" style={{ color: 'var(--text-muted)' }}>#{log.entityId}</span>}
                                        </td>
                                        <td className="text-xs" style={{ color: 'var(--text-secondary)' }}>{log.actor}</td>
                                        <td className="text-xs max-w-xs truncate hidden lg:table-cell" style={{ color: 'var(--text-secondary)' }} title={log.detail}>{log.detail}</td>
                                    </tr>
                                ))}
                                {filteredSystem.length === 0 && (
                                    <tr><td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>No system events found.</td></tr>
                                )}
                            </tbody>
                        </table>
                        {sysPag.total > 0 && (
                            <div className="px-4 py-3">
                                <Pagination page={sysPag.page} setPage={sysPag.setPage} pageSize={sysPag.pageSize} setPageSize={sysPag.setPageSize} total={sysPag.total} totalPages={sysPag.totalPages} />
                            </div>
                        )}
                    </div>
                </div>
            )}
            {/* Detail SidePanel */}
            <SidePanel
                isOpen={!!selectedLog}
                onClose={() => setSelectedLog(null)}
                title="Event Detail"
            >
                {selectedLog && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Timestamp</p>
                            <p className="text-sm font-mono" style={{ color: 'var(--text-primary)' }}>{formatTime(selectedLog.timestamp)}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>User</p>
                            <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{selectedLog.user}</p>
                        </div>
                        {selectedLog.ip && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>IP Address</p>
                                <p className="text-sm font-mono" style={{ color: 'var(--text-primary)' }}>{selectedLog.ip}</p>
                            </div>
                        )}
                        {selectedLog.mac && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>MAC Address</p>
                                <p className="text-sm font-mono" style={{ color: 'var(--text-primary)' }}>{selectedLog.mac}</p>
                            </div>
                        )}
                        {selectedLog.geo && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Geolocation</p>
                                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{selectedLog.geo}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Details</p>
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{selectedLog.details}</p>
                        </div>
                        {selectedLog.before && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Before</p>
                                <pre className="text-xs rounded-lg p-3 overflow-x-auto" style={{ background: 'var(--surface-overlay)', color: 'var(--text-secondary)' }}>
                                    {JSON.stringify(selectedLog.before, null, 2)}
                                </pre>
                            </div>
                        )}
                        {selectedLog.after && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>After</p>
                                <pre className="text-xs rounded-lg p-3 overflow-x-auto" style={{ background: 'var(--surface-overlay)', color: 'var(--text-secondary)' }}>
                                    {JSON.stringify(selectedLog.after, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )}
            </SidePanel>
        </div>
    );
};
