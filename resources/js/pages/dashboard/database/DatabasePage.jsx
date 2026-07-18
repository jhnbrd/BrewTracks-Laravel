// ─── Database Archiving Page ──────────────────────────────────────────────

import { useState } from 'react';
import { SectionHeader, Button, Badge, Card, StatCard, Modal } from '../../../components/ui/index';
import { Database, Archive, RefreshCw, Shield, CheckCircle2, RotateCcw, Trash2, Search } from 'lucide-react';
import { useAlertStore } from '../../../store/useAlertStore';
import { useArchivedRecords, useRestoreRecord, usePurgeRecord } from '../../../hooks/useArchive';
import { useDatabaseStats, useCreateBackup, useHealthCheck } from '../../../hooks/useApi';

const ENTITY_TYPES = [
  'Product', 'Ingredient', 'Employee', 'User',
  'PurchaseOrder', 'Order', 'Supplier', 'Discount',
];

export const DatabasePage = () => {
  const { success, info } = useAlertStore();
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  // Archive state
  const [entityType, setEntityType] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirmPurge, setConfirmPurge] = useState(null); // { entityType, entityId, displayName }

  const { data: archiveData, isLoading: archiveLoading } = useArchivedRecords({ entityType, search, page });
  const { data: dbStats, isLoading: dbStatsLoading } = useDatabaseStats();
  const backupMut = useCreateBackup();
  const healthMut = useHealthCheck();
  const restoreMut = useRestoreRecord();
  const purgeMut   = usePurgeRecord();

  const tableRows = dbStats?.tables ?? [];

  const records    = archiveData?.items     ?? [];
  const totalCount = archiveData?.totalCount ?? 0;
  const totalPages = archiveData?.totalPages ?? 1;

  const handleManualBackup = async () => {
    try {
      await backupMut.mutateAsync();
      setShowBackupModal(false);
    } catch { /* toast from hook */ }
  };

  const handleHealthCheck = async () => {
    try {
      const h = await healthMut.mutateAsync();
      info('Database Health', `${h.status} · ${h.totalRows?.toLocaleString()} rows · connected: ${h.databaseConnected}`);
    } catch { /* toast */ }
  };

  const handlePurgeConfirm = () => {
    if (!confirmPurge) return;
    purgeMut.mutate({ entityType: confirmPurge.entityType, entityId: confirmPurge.entityId });
    setConfirmPurge(null);
  };

  return (
    <div className="space-y-5 page-enter">
      <SectionHeader
        title="Database & Archiving"
        subtitle="Backup management, table overview, and data archiving"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" leftIcon={<RefreshCw size={14} />} onClick={handleHealthCheck} disabled={healthMut.isPending}>
              {healthMut.isPending ? 'Checking…' : 'Health Check'}
            </Button>
            <Button variant="brand" size="sm" leftIcon={<Archive size={14} />} onClick={() => setShowBackupModal(true)}>
              Manual Backup
            </Button>
          </div>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Rows" value={dbStatsLoading ? '…' : (dbStats?.totalRows?.toLocaleString() ?? '—')} icon={<Database size={20} />} color="primary" />
        <StatCard label="Archived Records" value={totalCount > 0 ? totalCount.toLocaleString() : '—'} icon={<Archive size={20} />} color="warning" />
        <StatCard label="Last Backup" value="Today" icon={<Archive size={20} />} color="success" />
        <StatCard label="Backup Streak" value="9 days" icon={<Shield size={20} />} color="success" />
      </div>

      {/* Auto-backup status */}
      <Card>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(34,197,94,0.1)' }}>
            <CheckCircle2 size={20} className="text-emerald-400" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Automatic Daily Backup — Active</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Daily at 12:00 AM · Retained for 30 days · Encrypted AES-256</p>
          </div>
          <Badge variant="success" size="sm">Running</Badge>
        </div>
      </Card>

      {/* Archive Records */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Archived Records</h2>
          <div className="flex gap-2 flex-wrap">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search…"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-7 pr-3 py-1.5 text-xs rounded-lg border"
                style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)', color: 'var(--text-primary)' }}
              />
            </div>
            <select
              value={entityType}
              onChange={(e) => { setEntityType(e.target.value); setPage(1); }}
              className="px-3 py-1.5 text-xs rounded-lg border"
              style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)', color: 'var(--text-primary)' }}
            >
              <option value="">All Types</option>
              {ENTITY_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {archiveLoading ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 rounded-xl animate-pulse" style={{ background: 'var(--surface-raised)' }} />
            ))}
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-10">
            <Archive size={32} className="mx-auto mb-2 opacity-20" />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No archived records found</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {records.map((rec) => (
                <div
                  key={`${rec.entityType}-${rec.entityId}`}
                  className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ background: 'var(--surface-raised)' }}
                >
                  <Badge variant="secondary" size="xs" className="flex-shrink-0 w-28 justify-center">{rec.entityType}</Badge>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{rec.displayName}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {rec.reference ? `${rec.reference} · ` : ''}
                      Archived by {rec.deletedBy} · {new Date(rec.deletedAt).toLocaleDateString('en-PH', { dateStyle: 'medium' })}
                    </p>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <Button
                      variant="outline" size="xs"
                      leftIcon={<RotateCcw size={11} />}
                      disabled={restoreMut.isPending}
                      onClick={() => restoreMut.mutate({ entityType: rec.entityType, entityId: rec.entityId })}
                    >
                      Restore
                    </Button>
                    <Button
                      variant="danger" size="xs"
                      leftIcon={<Trash2 size={11} />}
                      disabled={purgeMut.isPending}
                      onClick={() => setConfirmPurge({ entityType: rec.entityType, entityId: rec.entityId, displayName: rec.displayName })}
                    >
                      Purge
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-3 border-t" style={{ borderColor: 'var(--surface-border-soft)' }}>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Page {page} of {totalPages} · {totalCount} records
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="xs" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</Button>
                  <Button variant="outline" size="xs" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Table Overview */}
      <Card>
        <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          Table Overview
          <span className="text-xs font-normal ml-2" style={{ color: 'var(--text-muted)' }}>(live row counts)</span>
        </h2>
        <div className="space-y-2">
          {dbStatsLoading ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading table stats…</p>
          ) : tableRows.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No table data available.</p>
          ) : tableRows.map((t) => (
            <div key={t.tableName} className="flex items-center gap-3 py-2 border-b" style={{ borderColor: 'var(--surface-border-soft)' }}>
              <code className="text-xs font-mono flex-1" style={{ color: 'var(--color-primary)' }}>{t.tableName}</code>
              <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{Number(t.rowCount).toLocaleString()} rows</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Manual Backup Modal */}
      <Modal isOpen={showBackupModal} onClose={() => setShowBackupModal(false)} title="Manual Backup" size="sm">
        <div className="p-5 space-y-4">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            This will create a full snapshot of all tenant data including orders, inventory, audit logs, and configurations.
          </p>
          <div className="p-3 rounded-xl border" style={{ background: 'rgba(59,130,246,0.05)', borderColor: 'rgba(59,130,246,0.2)' }}>
            <p className="text-xs font-bold text-blue-400 mb-1">Backup will include:</p>
            {['Orders & Transactions', 'Inventory & Ingredients', 'Employees & Payroll', 'Audit Logs (both)', 'Products & Categories'].map((item) => (
              <p key={item} className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}><i className="fa-solid fa-check text-emerald-500" aria-hidden /> {item}</p>
            ))}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="md" onClick={() => setShowBackupModal(false)} className="flex-1">Cancel</Button>
            <Button variant="brand" size="md" onClick={handleManualBackup} className="flex-1" disabled={backupMut.isPending}>
              {backupMut.isPending ? 'Backing up…' : 'Start Backup'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Purge Confirmation Modal */}
      <Modal isOpen={!!confirmPurge} onClose={() => setConfirmPurge(null)} title="Permanently Delete Record" size="sm">
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(239,68,68,0.1)' }}
            >
              <Trash2 size={18} className="text-red-400" />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>This action cannot be undone.</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                <strong>{confirmPurge?.displayName}</strong> ({confirmPurge?.entityType}) will be permanently removed from the database.
              </p>
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <Button variant="outline" size="md" onClick={() => setConfirmPurge(null)} className="flex-1">Cancel</Button>
            <Button
              variant="danger" size="md"
              onClick={handlePurgeConfirm}
              className="flex-1"
              disabled={purgeMut.isPending}
            >
              {purgeMut.isPending ? 'Deleting…' : 'Permanently Delete'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
