// --- Void & Soft-Delete Approval Queue ------------------------------------
// Shows pending requests for void/delete operations.
// Approve or reject actions visible to tenant_owner and manager roles.

import { useState, useEffect } from 'react';
import { useApprovalStore } from '../../../store/useApprovalStore';
import { useAuthStore, SYSTEM_ROLES } from '../../../store/useAuthStore';
import { Card, Badge, Button, SectionHeader } from '../../../components/ui/index';
import { CollapsibleFilters } from '../../../components/shared/CollapsibleFilters';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { CheckCircle2, XCircle, Clock, ClipboardCheck, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { clsx } from 'clsx';

const TYPE_LABELS = { VOID: 'Void', SOFT_DELETE: 'Soft Delete' };
const typeVariant = { VOID: 'warning', SOFT_DELETE: 'danger' };
const statusVariant = { pending: 'warning', approved: 'success', rejected: 'danger' };

const fmtAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const fmtDate = (iso) =>
  new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const fmt = (n) => n != null ? `Php ${Number(n).toLocaleString()}` : null;

// -- Reject dialog ---------------------------------------------------------
const RejectDialog = ({ id, onConfirm, onCancel }) => {
  const [reason, setReason] = useState('');
  return (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
  <div className="w-full max-w-md rounded-2xl p-5 space-y-4" style={{ background: 'var(--surface-base)', border: '1px solid var(--surface-border)' }}>
  <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Reject Request</h3>
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Provide a reason for rejecting this request:</p>
  <textarea
  rows={3}
  value={reason}
  onChange={e => setReason(e.target.value)}
  placeholder="e.g. Request does not meet policy requirements..."
  className="w-full rounded-xl px-3 py-2 text-sm outline-none resize-none"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  <div className="flex justify-end gap-2">
  <Button variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
  <Button variant="danger" size="sm" disabled={!reason.trim()} onClick={() => onConfirm(reason.trim())}>
  Confirm Rejection
  </Button>
  </div>
  </div>
  </div>
  );
};

// -- Request card ----------------------------------------------------------
const RequestCard = ({ req, canResolve, onApprove, onReject }) => {
  const [expanded, setExpanded] = useState(false);

  return (
  <div className="rounded-2xl border p-4 space-y-3" style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}>
  <div className="flex items-start gap-3">
  <div className="p-2.5 rounded-xl flex-shrink-0" style={{ background: 'var(--surface-base)' }}>
  <ClipboardCheck size={18} style={{ color: req.type === 'VOID' ? 'var(--color-warning)' : 'var(--color-error)' }} />
  </div>
  <div className="flex-1 min-w-0">
  <div className="flex items-center gap-2 flex-wrap">
  <Badge variant={typeVariant[req.type]} size="xs">{TYPE_LABELS[req.type]}</Badge>
  <Badge variant="default" size="xs">{req.module}</Badge>
  {req.amount && (
  <span className="text-xs font-bold" style={{ color: 'var(--color-warning)' }}>{fmt(req.amount)}</span>
  )}
  </div>
  <p className="font-semibold text-sm mt-1 line-clamp-2" style={{ color: 'var(--text-primary)' }}>{req.entityName}</p>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
  Requested by <strong>{req.requestedBy}</strong>  ·  {fmtAgo(req.requestedAt)}
  </p>
  </div>
  <button
  onClick={() => setExpanded(v => !v)}
  className="p-1.5 rounded-lg hover:opacity-70"
  style={{ color: 'var(--text-muted)' }}
  >
  {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
  </button>
  </div>

  {expanded && (
  <div className="rounded-xl p-3 text-sm" style={{ background: 'var(--surface-base)', border: '1px solid var(--surface-border)' }}>
  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Stated Reason</p>
  <p style={{ color: 'var(--text-secondary)' }}>{req.reason}</p>
  <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
  Entity ID: <span className="font-mono">{req.entityId}</span>
  </p>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
  Submitted: {fmtDate(req.requestedAt)}
  </p>
  </div>
  )}

  {canResolve && (
  <div className="flex justify-end gap-2">
  <Button variant="ghost" size="sm" leftIcon={<XCircle size={14} />} onClick={() => onReject(req.id)}>
  Reject
  </Button>
  <Button variant="success" size="sm" leftIcon={<CheckCircle2 size={14} />} onClick={() => onApprove(req.id)}>
  Approve
  </Button>
  </div>
  )}
  </div>
  );
};

// -- History card ----------------------------------------------------------
const HistoryCard = ({ req }) => (
  <div className="rounded-2xl border p-4 space-y-2" style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}>
  <div className="flex items-center gap-2 flex-wrap">
  <Badge variant={typeVariant[req.type]} size="xs">{TYPE_LABELS[req.type]}</Badge>
  <Badge variant="default" size="xs">{req.module}</Badge>
  <Badge variant={statusVariant[req.status]} size="xs" className="ml-auto capitalize">{req.status}</Badge>
  </div>
  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{req.entityName}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
  Requested by <strong>{req.requestedBy}</strong>  ·  {fmtDate(req.requestedAt)}
  </p>
  <p className="text-xs" style={{ color: req.status === 'approved' ? 'var(--color-success)' : 'var(--color-error)' }}>
  {req.status === 'approved' ? 'Approved' : 'Rejected'} by {req.resolvedBy}  ·  {fmtAgo(req.resolvedAt)}
  </p>
  {req.resolutionNote && (
  <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>"{req.resolutionNote}"</p>
  )}
  </div>
);

// -- Main Page -------------------------------------------------------------
export const VoidApprovalsPage = () => {
  const { pendingRequests, historyRequests, loading, approveRequest, rejectRequest, loadPending, loadHistory } = useApprovalStore();
  const { currentRole, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('pending');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [dateRange, setDateRange] = useState({ start: null, end: null });

  useEffect(() => {
  loadPending();
  loadHistory();
  }, []);

  const canResolve = [SYSTEM_ROLES.TENANT_OWNER, SYSTEM_ROLES.MANAGER].includes(currentRole);

  const modules = [...new Set([...pendingRequests, ...historyRequests].map(r => r.module))];

  const filterList = (list) =>
  list.filter(r => {
  const matchModule = moduleFilter === 'all' || r.module === moduleFilter;
  const matchType = typeFilter === 'all' || r.type === typeFilter;
  const matchDate = !dateRange.start || !dateRange.end ||
  (r.requestedAt >= dateRange.start.toISOString() && r.requestedAt <= dateRange.end.toISOString());
  return matchModule && matchType && matchDate;
  });

  const filtered = filterList(activeTab === 'pending' ? pendingRequests : historyRequests);

  const { page, setPage, pageSize, setPageSize, totalPages, paged, total } = usePagination(filtered);

  const handleApprove = (id) => {
  approveRequest(id, null);
  };

  const handleRejectSubmit = (reason) => {
  rejectRequest(rejectTarget, reason);
  setRejectTarget(null);
  };

  return (
  <div className="space-y-5 page-enter">
  {/* Header */}
  <div>
  <SectionHeader title="Void & Delete Approvals" subtitle="Review requests to void or soft-delete records. All destructive actions require approval." />
  </div>

  {/* Stats row */}
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
  {[
  { label: 'Pending', value: pendingRequests.length, color: 'var(--color-warning)' },
  { label: 'Approved (all time)', value: historyRequests.filter(r => r.status === 'approved').length, color: 'var(--color-success)' },
  { label: 'Rejected (all time)', value: historyRequests.filter(r => r.status === 'rejected').length, color: 'var(--color-error)' },
  { label: 'Total Processed', value: historyRequests.length, color: 'var(--text-muted)' },
  ].map(stat => (
  <div key={stat.label} className="rounded-2xl p-4" style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)' }}>
  <p className="text-2xl font-black" style={{ color: stat.color }}>{stat.value}</p>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{stat.label}</p>
  </div>
  ))}
  </div>

  {/* Tabs */}
  <div className="flex items-center gap-1 p-1 rounded-xl w-fit" style={{ background: 'var(--surface-raised)' }}>
  {[
  { id: 'pending', label: `Pending (${pendingRequests.length})` },
  { id: 'history', label: 'History' },
  ].map(tab => (
  <button
  key={tab.id}
  onClick={() => setActiveTab(tab.id)}
  className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
  style={{
  background: activeTab === tab.id ? 'var(--color-primary)' : 'transparent',
  color: activeTab === tab.id ? 'white' : 'var(--text-muted)',
  }}
  >
  {tab.label}
  </button>
  ))}
  </div>

  {/* Date Range */}
  <DashboardDateRange onChange={(r) => setDateRange({ start: r.start, end: r.end })} />

  {/* Filters */}
  <CollapsibleFilters label="Filters">
  <div className="flex flex-wrap items-center gap-3">
  <div className="flex items-center gap-1.5">
  <Filter size={13} style={{ color: 'var(--text-muted)' }} />
  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Module:</span>
  <select
  value={moduleFilter}
  onChange={e => setModuleFilter(e.target.value)}
  className="rounded-lg px-2 py-1 text-xs outline-none"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  >
  <option value="all">All Modules</option>
  {modules.map(m => <option key={m} value={m}>{m}</option>)}
  </select>
  </div>
  <div className="flex items-center gap-1.5">
  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Type:</span>
  <select
  value={typeFilter}
  onChange={e => setTypeFilter(e.target.value)}
  className="rounded-lg px-2 py-1 text-xs outline-none"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  >
  <option value="all">All Types</option>
  <option value="VOID">Void</option>
  <option value="SOFT_DELETE">Soft Delete</option>
  </select>
  </div>
  </div>
  </CollapsibleFilters>

  {/* List */}
  {filtered.length === 0 ? (
  <div className="flex flex-col items-center justify-center py-16 text-center">
  <CheckCircle2 size={40} className="mb-3" style={{ color: 'var(--color-success)' }} />
  <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
  {activeTab === 'pending' ? 'No pending requests' : 'No history records match filters'}
  </p>
  <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
  {activeTab === 'pending' ? 'All clear  nothing awaiting approval.' : 'Try adjusting your filters.'}
  </p>
  </div>
  ) : (
  <div className="space-y-3">
  {activeTab === 'pending'
  ? paged.map(req => (
  <RequestCard
  key={req.id}
  req={req}
  canResolve={canResolve}
  onApprove={handleApprove}
  onReject={(id) => setRejectTarget(id)}
  />
  ))
  : paged.map(req => <HistoryCard key={req.id} req={req} />)
  }
  {total > 0 && (
  <Pagination page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} total={total} totalPages={totalPages} />
  )}
  </div>
  )}

  {/* Reject dialog */}
  {rejectTarget && (
  <RejectDialog
  id={rejectTarget}
  onConfirm={handleRejectSubmit}
  onCancel={() => setRejectTarget(null)}
  />
  )}
  </div>
  );
};
