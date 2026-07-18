// ─── Ledger Journal ───────────────────────────────────────────────────────
// Track all financial flows — deposits, expenses, income, adjustments.

import { useState } from 'react';
import { useLedgerEntries, useCreateLedgerEntry, useVerifyLedgerEntry, useVoidLedgerEntry } from '../../../hooks/useApi';
import { SectionHeader, Button, SearchInput, Card } from '../../../components/ui/index';
import { CollapsibleFilters } from '../../../components/shared/CollapsibleFilters';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { StatusText } from '../../../components/ui/StatusText';
import { SidePanel } from '../../../components/ui/SidePanel';
import { BookOpen, Plus, CheckCircle, ChevronRight, TrendingUp, TrendingDown, ChevronUp, ChevronDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { formatMoney, formatMoneyCompact } from '../../../utils/formatMoney';
import { downloadCsv } from '../../../utils/exportCsv';

const fmt = (n) => n == null ? '—' : formatMoney(n);
const fmtB = (n) => formatMoney(n, 0);

const ENTRY_TYPES = ['Deposit', 'Withdrawal', 'Expense', 'Income', 'Adjustment', 'Capital'];
const CATEGORIES = ['Sales Revenue', 'Procurement', 'Rent', 'Utilities', 'Payroll', 'Marketing', 'Capital', 'Loan', 'Miscellaneous'];
const BLANK_FORM = { date: '', type: '', category: '', description: '', debitAmount: '', creditAmount: '', reference: '', notes: '' };

// Chart data computed from entries
const buildCatData = (entries) => CATEGORIES.map((cat) => ({
  cat,
  debit: entries.filter((e) => e.category === cat).reduce((s, e) => s + (e.debit ?? 0), 0),
  credit: entries.filter((e) => e.category === cat).reduce((s, e) => s + (e.credit ?? 0), 0),
})).filter((d) => d.debit > 0 || d.credit > 0);

export const LedgerJournal = () => {
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const fromDate = dateRange.start ? dateRange.start.toISOString().slice(0, 10) : undefined;
  const toDate = dateRange.end ? dateRange.end.toISOString().slice(0, 10) : undefined;

  const { data: ledgerData } = useLedgerEntries({ fromDate, toDate });
  const createEntry = useCreateLedgerEntry();
  const verifyEntry = useVerifyLedgerEntry();
  const voidEntry = useVoidLedgerEntry();

  const entries = (ledgerData?.items ?? ledgerData ?? []).map(e => ({
  id: e.ledgerEntryId ?? e.id,
  date: (e.entryDate ?? e.date ?? '').slice(0, 10),
  type: e.entryType ?? e.type ?? '',
  category: e.category ?? '',
  description: e.description ?? '',
  debit: e.debitAmount ?? e.debit ?? null,
  credit: e.creditAmount ?? e.credit ?? null,
  balance: e.runningBalance ?? e.balance ?? 0,
  status: e.status ?? 'unverified',
  verifiedBy: e.verifiedBy ?? null,
  reference: e.reference ?? null,
  notes: e.notes ?? null,
  }));
  const catData = buildCatData(entries);
  const totalCredits = entries.reduce((s, e) => s + (e.credit ?? 0), 0);
  const totalDebits = entries.reduce((s, e) => s + (e.debit ?? 0), 0);
  const unverifiedCount = entries.filter(e => e.status === 'unverified').length;
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [voidModal, setVoidModal] = useState(null); // null | { entry }
  const [voidReason, setVoidReason] = useState('');
  const [form, setForm] = useState(BLANK_FORM);
  const [formError, setFormError] = useState('');

  const handleSort = (col) => {
  if (sortCol === col) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
  else { setSortCol(col); setSortDir('asc'); }
  };
  const SortIcon = ({ col }) => {
  if (sortCol !== col) return null;
  return sortDir === 'asc'
  ? <ChevronUp size={11} className="inline ml-1 opacity-70" />
  : <ChevronDown size={11} className="inline ml-1 opacity-70" />;
  };

  const filtered = entries
  .filter((e) => {
  if (!search) return true;
  const q = search.toLowerCase();
  return (
  e.description.toLowerCase().includes(q) ||
  e.category.toLowerCase().includes(q) ||
  e.type.toLowerCase().includes(q)
  );
  })
  .sort((a, b) => {
  let av, bv;
  if (sortCol === 'date') { av = a.date; bv = b.date; }
  else if (sortCol === 'type') { av = a.type; bv = b.type; }
  else if (sortCol === 'category') { av = a.category; bv = b.category; }
  else if (sortCol === 'debit') { av = a.debit ?? 0; bv = b.debit ?? 0; }
  else if (sortCol === 'credit') { av = a.credit ?? 0; bv = b.credit ?? 0; }
  else if (sortCol === 'balance') { av = a.balance; bv = b.balance; }
  else { av = a.date; bv = b.date; }
  if (av < bv) return sortDir === 'asc' ? -1 : 1;
  if (av > bv) return sortDir === 'asc' ? 1 : -1;
  return 0;
  });
  const { page, setPage, pageSize, setPageSize, totalPages, paged, total } = usePagination(filtered);

  const handleVerify = async (id) => {
  await verifyEntry.mutateAsync(id);
  setSelected(null);
  };

  const handleVoid = async () => {
  if (!voidReason.trim()) return;
  try {
  await voidEntry.mutateAsync({ id: voidModal.entry.id, reason: voidReason.trim() });
  setVoidModal(null);
  setVoidReason('');
  setSelected(null);
  } catch { /* toast shown by hook */ }
  };

  const handleSubmit = async () => {
  if (!form.date || !form.type || !form.category || !form.description) {
  setFormError('Date, type, category, and description are required.');
  return;
  }
  if (!form.debitAmount && !form.creditAmount) {
  setFormError('Enter either a debit or credit amount.');
  return;
  }
  await createEntry.mutateAsync({
  entryDate: form.date, entryType: form.type, category: form.category,
  description: form.description, debitAmount: form.debitAmount ? parseFloat(form.debitAmount) : null,
  creditAmount: form.creditAmount ? parseFloat(form.creditAmount) : null,
  reference: form.reference || null, notes: form.notes || null,
  });
  setShowModal(false);
  setForm(BLANK_FORM);
  setFormError('');
  };

  const netBalance = entries.reduce((s, e) => s + (e.credit ?? 0) - (e.debit ?? 0), 0);

  const exportLedger = () => {
  downloadCsv(
  `ledger-journal-${new Date().toISOString().slice(0, 10)}.csv`,
  ['Date', 'Type', 'Category', 'Description', 'Debit', 'Credit', 'Reference', 'Status'],
  entries.map((e) => [
  e.date ?? e.entryDate ?? '',
  e.type ?? e.entryType ?? '',
  e.category ?? '',
  e.description ?? '',
  e.debit ?? e.debitAmount ?? '',
  e.credit ?? e.creditAmount ?? '',
  e.reference ?? '',
  e.status ?? '',
  ]),
  );
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Ledger Journal"
  subtitle="Track all financial entries — deposits, expenses, capital movements"
  actions={
  <div className="flex gap-2">
  <Button variant="outline" size="sm" onClick={exportLedger}>Export Excel</Button>
  <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowModal(true)}>
  Add Entry
  </Button>
  </div>
  }
  />

  {/* Summary Cards */}
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
  <Card>
  <div className="flex items-center gap-2 mb-1">
  <TrendingUp size={14} className="text-success" />
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Credits</p>
  </div>
  <p className="text-xl font-black text-success">{fmtB(totalCredits)}</p>
  </Card>
  <Card>
  <div className="flex items-center gap-2 mb-1">
  <TrendingDown size={14} className="text-error" />
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Debits</p>
  </div>
  <p className="text-xl font-black text-error">{fmtB(totalDebits)}</p>
  </Card>
  <Card>
  <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Net Balance</p>
  <p className={`text-xl font-black ${netBalance >= 0 ? 'text-success' : 'text-error'}`}>
  {fmtB(Math.abs(netBalance))}
  </p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{netBalance >= 0 ? 'net credit' : 'net debit'}</p>
  </Card>
  <Card>
  <p className="text-xs mb-1 text-warning">Unverified Entries</p>
  <p className="text-xl font-black text-warning">{unverifiedCount}</p>
  </Card>
  </div>

  {/* Category Chart */}
  <Card>
  <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Entries by Category</h3>
  <ResponsiveContainer width="100%" height={200}>
  <BarChart data={catData} margin={{ top: 0, right: 5, left: -20, bottom: 0 }}>
  <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
  <XAxis dataKey="cat" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoneyCompact(v)} />
  <Tooltip
  contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 8 }}
  labelStyle={{ color: 'var(--text-primary)' }}
  />
  <Bar dataKey="credit" name="Credits" fill="var(--color-success)" radius={[3, 3, 0, 0]} />
  <Bar dataKey="debit" name="Debits" fill="var(--color-error)" radius={[3, 3, 0, 0]} />
  </BarChart>
  </ResponsiveContainer>
  </Card>

  {/* Date Range */}
  <DashboardDateRange onChange={(r) => setDateRange({ start: r.start, end: r.end })} />

  {/* Search */}
  <SearchInput
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  placeholder="Search entries..."
  className="max-w-md"
  />

  {/* Table */}
  <div className="table-container">
  <table>
  <thead>
  <tr>
  <th className="sortable" onClick={() => handleSort('date')}>Date <SortIcon col="date" /></th>
  <th className="sortable" onClick={() => handleSort('type')}>Type <SortIcon col="type" /></th>
  <th className="sortable" onClick={() => handleSort('category')}>Category <SortIcon col="category" /></th>
  <th>Description</th>
  <th className="sortable" onClick={() => handleSort('debit')}>Debit <SortIcon col="debit" /></th>
  <th className="sortable" onClick={() => handleSort('credit')}>Credit <SortIcon col="credit" /></th>
  <th className="sortable" onClick={() => handleSort('balance')}>Balance <SortIcon col="balance" /></th>
  <th>Status</th>
  <th className="w-8"></th>
  </tr>
  </thead>
  <tbody>
  {paged.map((e) => (
  <tr key={e.id} className="cursor-pointer hover:opacity-80" onClick={() => setSelected(e)}>
  <td className="text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{e.date}</td>
  <td className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{e.type}</td>
  <td className="text-xs" style={{ color: 'var(--text-muted)' }}>{e.category}</td>
  <td>
  <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{e.description}</p>
  {e.reference && <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{e.reference}</p>}
  </td>
  <td className="text-sm text-error font-medium">{e.debit ? fmt(e.debit) : '—'}</td>
  <td className="text-sm text-success font-medium">{e.credit ? fmt(e.credit) : '—'}</td>
  <td className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{fmtB(e.balance)}</td>
  <td><StatusText status={e.status} /></td>
  <td><ChevronRight size={14} style={{ color: 'var(--text-muted)' }} /></td>
  </tr>
  ))}
  {filtered.length === 0 && (
  <tr><td colSpan={9} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>No entries found.</td></tr>
  )}
  </tbody>
  </table>
  {total > 0 && (
  <div className="px-4 py-3">
  <Pagination page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} total={total} totalPages={totalPages} />
  </div>
  )}
  </div>

  {/* Add Entry Modal */}
  {showModal && (
  <div className="modal-backdrop">
  <div className="modal-panel modal-md">
  <div className="flex items-center justify-between mb-5">
  <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Add Journal Entry</h2>
  <button onClick={() => { setShowModal(false); setForm(BLANK_FORM); setFormError(''); }} className="p-1.5 rounded-lg hover:opacity-70" style={{ color: 'var(--text-muted)' }}>✕</button>
  </div>
  {formError && <p className="text-xs text-error mb-3 p-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.08)' }}>{formError}</p>}
  <div className="space-y-3">
  <div className="grid grid-cols-2 gap-3">
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Date *</label>
  <input type="date" className="input-base" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Type *</label>
  <select className="input-base" value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}>
  <option value="">Select type</option>
  {ENTRY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
  </select>
  </div>
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Category *</label>
  <select className="input-base" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
  <option value="">Select category</option>
  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
  </select>
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Description *</label>
  <input type="text" className="input-base" placeholder="Entry description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
  </div>
  <div className="grid grid-cols-2 gap-3">
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Debit Amount (Php)</label>
  <input type="number" className="input-base" placeholder="0.00" min="0" step="0.01" value={form.debitAmount} onChange={(e) => setForm((p) => ({ ...p, debitAmount: e.target.value, creditAmount: '' }))} />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Credit Amount (Php)</label>
  <input type="number" className="input-base" placeholder="0.00" min="0" step="0.01" value={form.creditAmount} onChange={(e) => setForm((p) => ({ ...p, creditAmount: e.target.value, debitAmount: '' }))} />
  </div>
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Reference # (optional)</label>
  <input type="text" className="input-base" placeholder="OR, invoice, or receipt number" value={form.reference} onChange={(e) => setForm((p) => ({ ...p, reference: e.target.value }))} />
  </div>
  </div>
  <div className="flex gap-2 justify-end mt-5">
  <Button variant="ghost" onClick={() => { setShowModal(false); setForm(BLANK_FORM); setFormError(''); }}>Cancel</Button>
  <Button variant="brand" onClick={handleSubmit}>Add Entry</Button>
  </div>
  </div>
  </div>
  )}

  {/* Detail Side Panel */}
  <SidePanel isOpen={!!selected} onClose={() => setSelected(null)} title="Journal Entry Detail">
  {selected && (
  <div className="space-y-4 text-sm">
  <div>
  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{selected.description}</p>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{selected.type} · {selected.category} · {selected.date}</p>
  </div>
  <div className="grid grid-cols-2 gap-3">
  <div className="p-2.5 rounded-lg" style={{ background: 'var(--surface-raised)' }}>
  <p className="text-xs text-error">Debit</p>
  <p className="font-bold text-error">{selected.debit ? fmt(selected.debit) : '—'}</p>
  </div>
  <div className="p-2.5 rounded-lg" style={{ background: 'var(--surface-raised)' }}>
  <p className="text-xs text-success">Credit</p>
  <p className="font-bold text-success">{selected.credit ? fmt(selected.credit) : '—'}</p>
  </div>
  </div>
  <div className="space-y-2">
  {[
  { label: 'Running Balance', value: fmtB(selected.balance) },
  { label: 'Reference', value: selected.reference ?? '—' },
  { label: 'Verified By', value: selected.verifiedBy ?? '—' },
  { label: 'Notes', value: selected.notes ?? '—' },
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
  {selected.status === 'unverified' && (
  <div className="flex gap-2 pt-2">
  <Button variant="brand" size="sm" fullWidth leftIcon={<CheckCircle size={13} />} onClick={() => handleVerify(selected.id)}>
  Verify Entry
  </Button>
  <Button variant="ghost" size="sm" onClick={() => setVoidModal({ entry: selected })}>Void</Button>
  </div>
  )}
  </div>
  )}
  </SidePanel>
  {/* Void Entry Modal */}
  {voidModal && (
  <div className="modal-backdrop">
  <div className="modal-panel modal-sm">
  <div className="flex items-center justify-between mb-4">
  <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Void Entry</h2>
  <button
  onClick={() => { setVoidModal(null); setVoidReason(''); }}
  className="p-1.5 rounded-lg hover:opacity-70"
  style={{ color: 'var(--text-muted)' }}
  >✕</button>
  </div>
  <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
  <strong style={{ color: 'var(--text-primary)' }}>{voidModal.entry.description}</strong>
  </p>
  <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
  This entry will be marked as voided and cannot be undone.
  </p>
  <div className="mb-4">
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Void Reason *</label>
  <input
  type="text"
  className="input-base"
  placeholder="e.g. Data entry error, Duplicate entry"
  value={voidReason}
  onChange={(e) => setVoidReason(e.target.value)}
  />
  </div>
  <div className="flex gap-2 justify-end">
  <Button variant="ghost" onClick={() => { setVoidModal(null); setVoidReason(''); }}>Cancel</Button>
  <Button
  variant="danger"
  disabled={!voidReason.trim() || voidEntry.isPending}
  onClick={handleVoid}
  >
  {voidEntry.isPending ? 'Voiding…' : 'Void Entry'}
  </Button>
  </div>
  </div>
  </div>
  )}
  </div>
  );
};
