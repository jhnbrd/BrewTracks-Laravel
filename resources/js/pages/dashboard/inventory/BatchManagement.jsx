// --- FIFO Batch Management -------------------------------------------------
// Tracks ingredient batches with expiry dates (FIFO consumption order).

import { useState } from 'react';
import { useIngredients, useSuppliers, useBatches, useCreateBatch } from '../../../hooks/useApi';
import { SectionHeader, Button, SearchInput, TabBar, Card, Modal, Input, Select } from '../../../components/ui/index';
import { StatusText } from '../../../components/ui/StatusText';
import { SidePanel } from '../../../components/ui/SidePanel';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { useAlertStore } from '../../../store/useAlertStore';
import { AlertTriangle, Package, ChevronRight } from 'lucide-react';

const today = new Date();

const getDaysUntilExpiry = (expiryDateStr) => {
  const exp = new Date(expiryDateStr);
  return Math.floor((exp - today) / (1000 * 60 * 60 * 24));
};

const getBatchStatus = (batch) => {
  if (batch.status === 'depleted') return 'depleted';
  if (batch.status === 'expired') return 'expired';
  const days = getDaysUntilExpiry(batch.expiryDate);
  if (days < 0) return 'expired';
  if (days <= 7) return 'expiring_soon';
  return 'active';
};

const fmt = (n) => `Php ${Number(n).toFixed(2)}`;

// --- Add Batch Modal ------------------------------------------------------
const AddBatchModal = ({ ingredients, suppliers, onSave, onClose }) => {
  const [form, setForm] = useState({
  ingredientId: '',
  quantityReceived: '',
  unitCost: '',
  expiryDate: '',
  supplierId: '',
  purchaseOrderRef: '',
  });
  const upd = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const handleSubmit = () => {
  if (!form.ingredientId || !form.quantityReceived || !form.unitCost || !form.expiryDate) return;
  const ing = ingredients.find((i) => i.id === form.ingredientId);
  const sup = suppliers.find((s) => s.id === form.supplierId);
  const qty = parseFloat(form.quantityReceived);
  const cost = parseFloat(form.unitCost);
  onSave({ ingredientId: form.ingredientId, quantityReceived: qty, unitCost: cost, expiryDate: form.expiryDate, supplierId: form.supplierId, purchaseOrderRef: form.purchaseOrderRef });
  };

  return (
  <Modal isOpen onClose={onClose} title="Add Ingredient Batch" size="md">
  <div className="p-5 space-y-4">
  <Select label="Ingredient *" value={form.ingredientId} onChange={(e) => upd('ingredientId', e.target.value)}>
  <option value="">Select ingredient</option>
  {ingredients.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
  </Select>
  <div className="grid grid-cols-2 gap-4">
  <Input label="Quantity Received *" type="number" placeholder="e.g. 5000" value={form.quantityReceived} onChange={(e) => upd('quantityReceived', e.target.value)} />
  <Input label="Unit Cost (Php) *" type="number" placeholder="e.g. 0.15" value={form.unitCost} onChange={(e) => upd('unitCost', e.target.value)} />
  </div>
  <div className="grid grid-cols-2 gap-4">
  <Input label="Expiry Date *" type="date" value={form.expiryDate} onChange={(e) => upd('expiryDate', e.target.value)} />
  <Select label="Supplier" value={form.supplierId} onChange={(e) => upd('supplierId', e.target.value)}>
  <option value="">No supplier</option>
  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
  </Select>
  </div>
  <Input label="PO Reference (optional)" placeholder="e.g. PO-2026-045" value={form.purchaseOrderRef} onChange={(e) => upd('purchaseOrderRef', e.target.value)} />
  <div className="flex gap-3 pt-2">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button variant="brand" size="md" onClick={handleSubmit} className="flex-1">Add Batch</Button>
  </div>
  </div>
  </Modal>
  );
};

export const BatchManagement = () => {
  const { data: batchesData } = useBatches();
  const { data: ingredientsData } = useIngredients();
  const { data: suppliersData } = useSuppliers();
  const createBatch = useCreateBatch();

  const ingredients = (ingredientsData?.items ?? ingredientsData ?? []).map(i => ({ id: i.ingredientId, name: i.ingredientName, unit: i.unit ?? 'g' }));
  const suppliers = (suppliersData?.items ?? suppliersData ?? []).map(s => ({ id: s.supplierId, name: s.supplierName ?? s.name }));
  const batches = (batchesData?.items ?? batchesData ?? []).map(b => ({
  id: b.batchId ?? b.id, ingredientId: b.ingredientId,
  ingredientName: b.ingredientName ?? '', batchNumber: b.batchNumber ?? '',
  quantityReceived: b.quantityReceived ?? 0, quantityRemaining: b.quantityRemaining ?? 0,
  unit: b.unit ?? 'g', unitCost: b.unitCost ?? 0,
  totalCost: b.totalCost ?? 0, status: b.status ?? 'active',
  expiryDate: (b.expiryDate ?? '').slice(0, 10),
  receivedDate: (b.receivedDate ?? b.createdAt ?? '').slice(0, 10),
  supplierName: b.supplierName ?? '',
  }));
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const [showAddModal, setShowAddModal] = useState(false);
  const { success, warning } = useAlertStore();

  const criticalBatches = batches.filter((b) => {
  const days = getDaysUntilExpiry(b.expiryDate);
  return b.status === 'active' && days >= 0 && days <= 3;
  });

  const expiringBatches = batches.filter((b) => {
  const days = getDaysUntilExpiry(b.expiryDate);
  return b.status === 'active' && days >= 0 && days <= 7;
  });

  const filteredAll = batches.filter((b) =>
  b.ingredientName.toLowerCase().includes(search.toLowerCase()) ||
  b.batchNumber.toLowerCase().includes(search.toLowerCase())
  );

  const displayBatches = (tab === 'expiring'
  ? expiringBatches.filter((b) =>
  b.ingredientName.toLowerCase().includes(search.toLowerCase()) ||
  b.batchNumber.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate))
  : filteredAll
  ).filter((b) => {
  if (!dateRange.start || !dateRange.end) return true;
  const d = new Date(b.receivedDate);
  return d >= dateRange.start && d <= dateRange.end;
  });

  const { page, setPage, pageSize, setPageSize, totalPages, paged, total } = usePagination(displayBatches);

  const handleAddBatch = async (payload) => {
  await createBatch.mutateAsync(payload);
  setShowAddModal(false);
  success('Batch Added', 'New ingredient batch recorded.');
  };

  const handleDiscard = (batch) => {
  setSelected(null);
  warning('Batch Discarded', `${batch.batchNumber} marked as depleted.`);
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Ingredient Batch Management"
  subtitle="FIFO consumption order  oldest non-expired batch first"
  actions={
  <Button variant="brand" size="sm" leftIcon={<Package size={14} />} onClick={() => setShowAddModal(true)}>
  Add Batch
  </Button>
  }
  />

  {/* Critical expiry banner */}
  {criticalBatches.length > 0 && (
  <div
  className="flex items-start gap-3 px-4 py-3 rounded-xl border"
  style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.25)' }}
  >
  <AlertTriangle size={18} className="text-error mt-0.5 flex-shrink-0" />
  <div>
  <p className="text-sm font-bold text-error">
  {criticalBatches.length} batch{criticalBatches.length > 1 ? 'es' : ''} expiring within 3 days
  </p>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
  {criticalBatches.map((b) => b.ingredientName).join(', ')}
  </p>
  </div>
  </div>
  )}

  <TabBar
  active={tab}
  onChange={setTab}
  tabs={[
  { id: 'all', label: 'All Batches', badge: batches.length },
  { id: 'expiring', label: 'Expiring Soon', badge: expiringBatches.length },
  ]}
  />

  <SearchInput
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  placeholder="Search by ingredient or batch number..."
  className="max-w-md"
  />

  {/* Date Range */}
  <DashboardDateRange onChange={(r) => setDateRange({ start: r.start, end: r.end })} />

  <div className="table-container">
  <table>
  <thead>
  <tr>
  <th>Ingredient</th>
  <th>Batch #</th>
  <th className="hidden md:table-cell">Qty Remaining</th>
  <th className="hidden lg:table-cell">Unit Cost</th>
  <th className="hidden md:table-cell">Received</th>
  <th>Expiry Date</th>
  <th>Status</th>
  <th className="w-8"></th>
  </tr>
  </thead>
  <tbody>
  {paged.map((batch) => {
  const resolvedStatus = getBatchStatus(batch);
  const days = getDaysUntilExpiry(batch.expiryDate);
  return (
  <tr
  key={batch.id}
  className="cursor-pointer hover:opacity-80"
  onClick={() => setSelected(batch)}
  >
  <td>
  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{batch.ingredientName}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{batch.supplierName}</p>
  </td>
  <td className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>{batch.batchNumber}</td>
  <td className="hidden md:table-cell text-sm" style={{ color: 'var(--text-primary)' }}>
  {batch.quantityRemaining.toLocaleString()} {batch.unit}
  </td>
  <td className="hidden lg:table-cell text-xs" style={{ color: 'var(--text-muted)' }}>
  Php{batch.unitCost}/{batch.unit}
  </td>
  <td className="hidden md:table-cell text-xs" style={{ color: 'var(--text-muted)' }}>{batch.receivedDate}</td>
  <td>
  <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{batch.expiryDate}</p>
  {resolvedStatus === 'active' && days >= 0 && (
  <p className="text-xs" style={{ color: days <= 7 ? 'var(--color-warning)' : 'var(--text-muted)' }}>
  {days}d remaining
  </p>
  )}
  </td>
  <td><StatusText status={resolvedStatus} /></td>
  <td><ChevronRight size={14} style={{ color: 'var(--text-muted)' }} /></td>
  </tr>
  );
  })}
  {displayBatches.length === 0 && (
  <tr>
  <td colSpan={8} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
  No batches found.
  </td>
  </tr>
  )}
  </tbody>
  </table>
  {total > 0 && (
  <div className="px-4 py-3">
  <Pagination page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} total={total} totalPages={totalPages} />
  </div>
  )}
  </div>

  {/* Detail Panel */}
  <SidePanel
  isOpen={!!selected}
  onClose={() => setSelected(null)}
  title="Batch Details"
  >
  {selected && (
  <div className="space-y-4 text-sm">
  <div>
  <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>{selected.ingredientName}</h3>
  <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{selected.batchNumber}</p>
  </div>

  <div className="grid grid-cols-2 gap-3">
  {[
  { label: 'Received', value: selected.receivedDate },
  { label: 'Expiry Date', value: selected.expiryDate },
  { label: 'Qty Received', value: `${selected.quantityReceived.toLocaleString()} ${selected.unit}` },
  { label: 'Qty Remaining', value: `${selected.quantityRemaining.toLocaleString()} ${selected.unit}` },
  { label: 'Unit Cost', value: `Php ${selected.unitCost}/${selected.unit}` },
  { label: 'Total Cost', value: fmt(selected.totalCost) },
  ].map(({ label, value }) => (
  <div key={label} className="p-2.5 rounded-lg" style={{ background: 'var(--surface-raised)' }}>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
  <p className="font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>{value}</p>
  </div>
  ))}
  </div>

  <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--surface-border)' }}>
  <div className="flex justify-between">
  <span style={{ color: 'var(--text-muted)' }}>PO Reference</span>
  <span className="font-mono text-xs" style={{ color: 'var(--text-primary)' }}>{selected.purchaseOrderRef ?? ''}</span>
  </div>
  <div className="flex justify-between">
  <span style={{ color: 'var(--text-muted)' }}>Received By</span>
  <span style={{ color: 'var(--text-primary)' }}>{selected.receivedBy}</span>
  </div>
  <div className="flex justify-between">
  <span style={{ color: 'var(--text-muted)' }}>Supplier</span>
  <span style={{ color: 'var(--text-primary)' }}>{selected.supplierName}</span>
  </div>
  <div className="flex justify-between">
  <span style={{ color: 'var(--text-muted)' }}>Status</span>
  <StatusText status={getBatchStatus(selected)} />
  </div>
  </div>

  {getBatchStatus(selected) !== 'depleted' && (
  <Button variant="danger" size="sm" fullWidth onClick={() => handleDiscard(selected)}>
  Discard Batch
  </Button>
  )}
  </div>
  )}
  </SidePanel>

  {showAddModal && <AddBatchModal ingredients={ingredients} suppliers={suppliers} onSave={handleAddBatch} onClose={() => setShowAddModal(false)} />}
  </div>
  );
};
