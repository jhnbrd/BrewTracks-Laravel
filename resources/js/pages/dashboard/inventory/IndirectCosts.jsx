// --- Indirect Cost Movements ----------------------------------------------
// Log and track overhead costs not captured by POS or procurement.

import { useState } from 'react';
import { IC_CATEGORIES } from '../../../data/mockIndirectCosts';
import { getApiErrorMessage } from '../../../lib/apiErrors';
import { formatMoney } from '../../../utils/formatMoney';
import { useIndirectCosts, useCreateIndirectCost, useApproveIndirectCost, useRejectIndirectCost } from '../../../hooks/useApi';
import { SectionHeader, Button, SearchInput, Card } from '../../../components/ui/index';
import { CollapsibleFilters } from '../../../components/shared/CollapsibleFilters';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { StatusText } from '../../../components/ui/StatusText';
import { SidePanel } from '../../../components/ui/SidePanel';
import { Plus, ChevronRight, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const fmt = (n) => `Php ${Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;

const BLANK_FORM = {
  date: '', category: '', description: '', amount: '', reference: '', notes: '',
};

export const IndirectCosts = () => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(BLANK_FORM);
  const [formError, setFormError] = useState('');
  const [dateRange, setDateRange] = useState({ start: null, end: null });

  const { data: apiData } = useIndirectCosts({ search, category: catFilter });
  const createMutation = useCreateIndirectCost();
  const approveMutation = useApproveIndirectCost();
  const rejectMutation = useRejectIndirectCost();

  const rawCosts = apiData?.items ?? apiData ?? [];
  // Normalize keys: API uses movementId, mock uses id
  const costs = rawCosts.map((c) => ({
  ...c,
  id: c.movementId ?? c.id,
  category: c.category ?? c.costCategory,
  status: c.status ?? c.approvalStatus,
  }));

  const filtered = costs.filter((c) => {
  const matchSearch = c.description.toLowerCase().includes(search.toLowerCase()) ||
  c.category.toLowerCase().includes(search.toLowerCase());
  const matchCat = catFilter === 'All' || c.category === catFilter;
  const matchDate = !dateRange.start || !dateRange.end ||
  (c.date >= dateRange.start.toISOString().slice(0, 10) && c.date <= dateRange.end.toISOString().slice(0, 10));
  return matchSearch && matchCat && matchDate;
  });

  const { page, setPage, pageSize, setPageSize, totalPages, paged, total } = usePagination(filtered);

  const totalApproved = costs.filter((c) => c.status === 'approved').reduce((s, c) => s + c.amount, 0);
  const pendingCount = costs.filter((c) => c.status === 'pending' || c.status === 'pending_approval').length;

  const handleSubmit = async () => {
  if (!form.date || !form.category || !form.description || !form.amount) {
  setFormError('Date, category, description, and amount are required.');
  return;
  }
  try {
  await createMutation.mutateAsync({
  date: form.date,
  category: form.category,
  description: form.description,
  amount: parseFloat(form.amount),
  reference: form.reference || null,
  notes: form.notes || null,
  });
  toast.success('Cost logged and pending approval.');
  setShowModal(false);
  setForm(BLANK_FORM);
  setFormError('');
  } catch (e) {
  toast.error(getApiErrorMessage(e, 'Failed to log cost. Please try again.'));
  }
  };

  const handleApprove = async (id) => {
  try {
  await approveMutation.mutateAsync(id);
  toast.success('Cost entry approved.');
  setSelected(null);
  } catch (e) {
  toast.error(getApiErrorMessage(e, 'Failed to approve indirect cost.'));
  }
  };

  // Category totals for summary
  const catTotals = IC_CATEGORIES.reduce((acc, cat) => {
  acc[cat] = costs.filter((c) => c.category === cat && c.status === 'approved')
  .reduce((s, c) => s + Number(c.amount), 0);
  return acc;
  }, {});

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Indirect Cost Movements"
  subtitle="Overhead expenses not tracked through POS or procurement"
  actions={
  <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowModal(true)}>
  Log Cost
  </Button>
  }
  />

  {/* Summary */}
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
  <Card>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Approved (Period)</p>
  <p className="text-xl font-black mt-1" style={{ color: 'var(--color-primary)' }}>{fmt(totalApproved)}</p>
  </Card>
  <Card>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Pending Approval</p>
  <p className="text-xl font-black mt-1 text-warning">{pendingCount}</p>
  </Card>
  <Card>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Top Category</p>
  <p className="text-sm font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
  {Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''}
  </p>
  </Card>
  <Card>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Entries</p>
  <p className="text-xl font-black mt-1" style={{ color: 'var(--text-primary)' }}>{costs.length}</p>
  </Card>
  </div>

  {/* Date Range */}
  <DashboardDateRange onChange={(r) => setDateRange({ start: r.start, end: r.end })} />

  {/* Filters */}
  <CollapsibleFilters
  label="Category"
  leading={
  <SearchInput
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  placeholder="Search costs..."
  className="w-full"
  />
  }
  >
  <div className="flex gap-1.5 flex-wrap">
  {['All', ...IC_CATEGORIES].map((cat) => (
  <button
  key={cat}
  onClick={() => setCatFilter(cat)}
  className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border"
  style={{
  background: catFilter === cat ? 'var(--color-primary)' : 'var(--surface-raised)',
  color: catFilter === cat ? '#fff' : 'var(--text-muted)',
  borderColor: catFilter === cat ? 'var(--color-primary)' : 'var(--surface-border)',
  }}
  >
  {cat}
  </button>
  ))}
  </div>
  </CollapsibleFilters>

  {/* Table */}
  <div className="table-container">
  <table>
  <thead>
  <tr>
  <th>Date</th>
  <th>Category</th>
  <th>Description</th>
  <th>Amount</th>
  <th className="hidden md:table-cell">Reference</th>
  <th>Status</th>
  <th className="hidden lg:table-cell">Approved By</th>
  <th className="w-8"></th>
  </tr>
  </thead>
  <tbody>
  {paged.map((c) => (
  <tr key={c.id} className="cursor-pointer hover:opacity-80" onClick={() => setSelected(c)}>
  <td className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.date}</td>
  <td className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{c.category}</td>
  <td>
  <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{c.description}</p>
  {c.notes && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.notes}</p>}
  </td>
  <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{fmt(c.amount)}</td>
  <td className="text-xs font-mono hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>
  {c.reference ?? ''}
  </td>
  <td><StatusText status={c.status} /></td>
  <td className="text-xs hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>
  {c.approvedBy ?? ''}
  </td>
  <td><ChevronRight size={14} style={{ color: 'var(--text-muted)' }} /></td>
  </tr>
  ))}
  {filtered.length === 0 && (
  <tr>
  <td colSpan={8} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
  No cost entries found.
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

  {/* Category Summary */}
  <Card>
  <h3 className="font-bold text-sm mb-3" style={{ color: 'var(--text-primary)' }}>Total by Category (Approved)</h3>
  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
  {Object.entries(catTotals)
  .filter(([, v]) => v > 0)
  .sort((a, b) => b[1] - a[1])
  .map(([cat, total]) => (
  <div key={cat} className="p-2.5 rounded-lg" style={{ background: 'var(--surface-raised)' }}>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{cat}</p>
  <p className="font-bold text-sm mt-0.5" style={{ color: 'var(--text-primary)' }}>{fmt(total)}</p>
  </div>
  ))}
  </div>
  </Card>

  {/* Add Cost Modal */}
  {showModal && (
  <div className="modal-backdrop">
  <div className="modal-panel modal-md">
  <div className="flex items-center justify-between mb-5">
  <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Log Indirect Cost</h2>
  <button onClick={() => { setShowModal(false); setFormError(''); setForm(BLANK_FORM); }}
  className="p-1.5 rounded-lg hover:opacity-70" style={{ color: 'var(--text-muted)' }}>
  
  </button>
  </div>

  {formError && (
  <p className="text-xs text-error mb-3 p-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.08)' }}>
  {formError}
  </p>
  )}

  <div className="space-y-3">
  <div className="grid grid-cols-2 gap-3">
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Date *</label>
  <input type="date" className="input-base" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Category *</label>
  <select className="input-base" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
  <option value="">Select category</option>
  {IC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
  </select>
  </div>
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Description *</label>
  <input type="text" className="input-base" placeholder="Brief description of cost" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
  </div>
  <div className="grid grid-cols-2 gap-3">
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Amount (Php) *</label>
  <input type="number" className="input-base" placeholder="0.00" min="0" step="0.01" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Reference # (optional)</label>
  <input type="text" className="input-base" placeholder="Receipt or OR number" value={form.reference} onChange={(e) => setForm((p) => ({ ...p, reference: e.target.value }))} />
  </div>
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Notes (optional)</label>
  <textarea className="input-base" rows={2} placeholder="Additional notes..." value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
  </div>
  </div>

  <div className="flex gap-2 justify-end mt-5">
  <Button variant="ghost" onClick={() => { setShowModal(false); setForm(BLANK_FORM); setFormError(''); }}>Cancel</Button>
  <Button variant="brand" onClick={handleSubmit}>Submit for Approval</Button>
  </div>
  </div>
  </div>
  )}

  {/* Detail Panel */}
  <SidePanel isOpen={!!selected} onClose={() => setSelected(null)} title="Cost Entry Detail">
  {selected && (
  <div className="space-y-4 text-sm">
  <div>
  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{selected.description}</p>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{selected.category}  ·  {selected.date}</p>
  </div>
  <div className="p-3 rounded-xl" style={{ background: 'var(--surface-raised)' }}>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Amount</p>
  <p className="text-2xl font-black" style={{ color: 'var(--color-primary)' }}>{fmt(selected.amount)}</p>
  </div>
  <div className="space-y-2">
  {[
  { label: 'Reference', value: selected.reference ?? '' },
  { label: 'Logged By', value: selected.loggedBy },
  { label: 'Approved By', value: selected.approvedBy ?? '' },
  { label: 'Notes', value: selected.notes ?? '' },
  ].map(({ label, value }) => (
  <div key={label} className="flex justify-between">
  <span style={{ color: 'var(--text-muted)' }}>{label}</span>
  <span style={{ color: 'var(--text-primary)' }}>{value}</span>
  </div>
  ))}
  <div className="flex justify-between">
  <span style={{ color: 'var(--text-muted)' }}>Status</span>
  <StatusText status={selected.status} />
  </div>
  </div>
  {(selected.status === 'pending_approval' || selected.status === 'pending') && (
  <Button
  variant="brand"
  size="sm"
  fullWidth
  leftIcon={<CheckCircle size={14} />}
  onClick={() => handleApprove(selected.id)}
  >
  Approve Cost Entry
  </Button>
  )}
  </div>
  )}
  </SidePanel>
  </div>
  );
};
