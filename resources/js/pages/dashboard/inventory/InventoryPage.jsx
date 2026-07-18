// --- Inventory Page --------------------------------------------------------

import { useState } from 'react';
import { useIngredients, useCreateIngredient, useUpdateIngredient, useSuppliers, useAdjustStock } from '../../../hooks/useApi';
import { Badge, Button, SectionHeader, Modal, Input, Select, EmptyState } from '../../../components/ui/index';
import { CollapsibleFilters } from '../../../components/shared/CollapsibleFilters';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { Plus, Search, Edit2, AlertTriangle, Sliders } from 'lucide-react';
import { clsx } from 'clsx';
import { ImageUploadField } from '../../../components/shared/ImageUploadField';

const IngredientModal = ({ ingredient, suppliers, onSave, onClose }) => {
  const [form, setForm] = useState(ingredient ?? {
  name: '', category: '', unit: 'g', stock: '', criticalThreshold: '', warningThreshold: '', supplierId: '', costPerUnit: '', imageUrl: '',
  });
  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }));
  const isEdit = !!ingredient?.id;

  return (
  <Modal isOpen onClose={onClose} title={isEdit ? 'Edit Ingredient' : 'Add Ingredient'} size="md">
  <div className="p-5 space-y-4">
  <div className="grid grid-cols-2 gap-4">
  <Input label="Ingredient Name *" placeholder="e.g. Espresso Beans" value={form.name} onChange={(e) => update('name', e.target.value)} />
  <Input label="Category" placeholder="e.g. Coffee" value={form.category} onChange={(e) => update('category', e.target.value)} />
  </div>
  <div className="grid grid-cols-3 gap-4">
  <Select label="Unit" value={form.unit} onChange={(e) => update('unit', e.target.value)}>
  {['g', 'kg', 'ml', 'L', 'pcs', 'oz'].map((u) => <option key={u}>{u}</option>)}
  </Select>
  <Input label="Current Stock *" type="number" placeholder="0" value={form.stock} onChange={(e) => update('stock', e.target.value)} />
  <Input label="Cost/Unit (Php)" type="number" placeholder="0.00" value={form.costPerUnit} onChange={(e) => update('costPerUnit', e.target.value)} />
  </div>
  <div className="grid grid-cols-2 gap-4">
  <Input label="Critical Threshold" type="number" placeholder="Alert below this" value={form.criticalThreshold} onChange={(e) => update('criticalThreshold', e.target.value)} />
  <Input label="Warning Threshold" type="number" placeholder="Warn below this" value={form.warningThreshold} onChange={(e) => update('warningThreshold', e.target.value)} />
  </div>
  <Select label="Supplier" value={form.supplierId} onChange={(e) => update('supplierId', e.target.value)}>
  <option value="">No supplier assigned</option>
  {(suppliers ?? []).map((s) => <option key={s.supplierId} value={s.supplierId}>{s.supplierName}</option>)}
  </Select>
  <ImageUploadField
  label="Ingredient image"
  value={form.imageUrl ?? ''}
  onChange={(url) => update('imageUrl', url)}
  folder="brewtracks/ingredients"
  />
  <div className="flex gap-3 pt-2">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button variant="brand" size="md" onClick={() => onSave(form)} className="flex-1">{isEdit ? 'Save Changes' : 'Add Ingredient'}</Button>
  </div>
  </div>
  </Modal>
  );
};

const AdjustStockModal = ({ ingredient, adjustMut, onClose }) => {
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
  const d = parseFloat(delta);
  if (!d || d === 0) { setError('Enter a non-zero adjustment amount.'); return; }
  if (!reason.trim()) { setError('Reason is required.'); return; }
  try {
  await adjustMut.mutateAsync({ id: ingredient.id, delta: d, reason: reason.trim() });
  onClose();
  } catch { /* toast shown by hook */ }
  };

  return (
  <Modal isOpen onClose={onClose} title={`Adjust Stock  ${ingredient.name}`} size="sm">
  <div className="p-5 space-y-4">
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
  Current stock: <strong style={{ color: 'var(--text-primary)' }}>{ingredient.stock} {ingredient.unit}</strong>
  </p>
  {error && (
  <p className="text-xs text-error p-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.08)' }}>{error}</p>
  )}
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
  Delta (positive = add, negative = remove) *
  </label>
  <Input
  type="number"
  placeholder="e.g. -5 or 10"
  value={delta}
  onChange={(e) => { setDelta(e.target.value); setError(''); }}
  />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Reason *</label>
  <Input
  placeholder="e.g. Spoilage, Count correction"
  value={reason}
  onChange={(e) => { setReason(e.target.value); setError(''); }}
  />
  </div>
  <div className="flex gap-3 pt-1">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button
  variant="brand"
  size="md"
  className="flex-1"
  disabled={adjustMut.isPending}
  onClick={handleSubmit}
  >
  {adjustMut.isPending ? 'Saving...' : 'Apply Adjustment'}
  </Button>
  </div>
  </div>
  </Modal>
  );
};

export const InventoryPage = () => {
  const [search, setSearch] = useState('');
  const [editTarget, setEditTarget] = useState(null);
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');

  const adjustMut = useAdjustStock();

  const { data: ingredientsData, isLoading } = useIngredients({ search });
  const { data: suppliersData } = useSuppliers();
  const createIngredient = useCreateIngredient();
  const updateIngredient = useUpdateIngredient();

  const rawIngredients = ingredientsData?.items ?? ingredientsData ?? [];
  const suppliers = Array.isArray(suppliersData) ? suppliersData : (suppliersData?.items ?? []);

  // Map API fields to UI fields
  const ingredients = rawIngredients.map(i => ({
  id: i.ingredientId, name: i.ingredientName, category: i.category ?? '',
  unit: i.unit, stock: i.currentStock, costPerUnit: i.costPerUnit ?? 0,
  criticalThreshold: i.criticalThreshold, warningThreshold: i.warningThreshold,
  supplierId: i.supplierId,
  imageUrl: i.imageUrl ?? '',
  }));

  const getStockStatus = (ing) => {
  if (ing.stock <= ing.criticalThreshold) return 'critical';
  if (ing.stock <= ing.warningThreshold) return 'warning';
  return 'ok';
  };

  const categories = ['all', ...new Set(ingredients.map((i) => i.category).filter(Boolean))];
  const filtered = ingredients.filter((i) => {
  const matchSearch = i.name.toLowerCase().includes(search.toLowerCase());
  const matchCat = categoryFilter === 'all' || i.category === categoryFilter;
  return matchSearch && matchCat;
  });

  const { page, setPage, pageSize, setPageSize, totalPages, paged, total } = usePagination(filtered);

  const handleSave = async (form) => {
  const payload = {
  ingredientName: form.name,
  category: form.category,
  unit: form.unit,
  currentStock: Number(form.stock),
  criticalThreshold: Number(form.criticalThreshold),
  warningThreshold: Number(form.warningThreshold),
  costPerUnit: form.costPerUnit ? Number(form.costPerUnit) : null,
  supplierId: form.supplierId || null,
  imageUrl: form.imageUrl || null,
  };
  if (form.id) await updateIngredient.mutateAsync({ id: form.id, ...payload });
  else await createIngredient.mutateAsync(payload);
  setEditTarget(null);
  };

  const statusConfig = {
  ok: { badge: 'success', label: 'OK', barColor: 'bg-emerald-500' },
  warning: { badge: 'warning', label: 'Low', barColor: 'bg-yellow-500' },
  critical: { badge: 'danger', label: 'Critical', barColor: 'bg-rose-500' },
  };

  const criticalCount = ingredients.filter((i) => getStockStatus(i) === 'critical').length;

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Inventory"
  subtitle={`${ingredients.length} ingredients tracked  ·  ${criticalCount > 0 ? ` ${criticalCount} critical` : 'All levels OK'}`}
  actions={
  <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setEditTarget({})}>
  Add Ingredient
  </Button>
  }
  />

  {/* Critical banner */}
  {criticalCount > 0 && (
  <div className="flex items-center gap-3 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3">
  <AlertTriangle size={16} className="text-rose-400" />
  <p className="text-sm text-rose-300 font-medium">
  {criticalCount} ingredient{criticalCount > 1 ? 's' : ''} at critical levels. Generate purchase orders immediately.
  </p>
  </div>
  )}

  {/* Date Range */}
  <DashboardDateRange onChange={() => { }} />

  {/* Filters */}
  <CollapsibleFilters
  label="Category"
  leading={
  <div className="relative">
  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
  <input
  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
  placeholder="Search ingredients..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  />
  </div>
  }
  >
  <div className="flex gap-2 flex-wrap">
  {categories.map((c) => (
  <button
  key={c}
  onClick={() => setCategoryFilter(c)}
  className={clsx(
  'px-3 py-2 rounded-xl text-xs font-semibold transition-all capitalize',
  categoryFilter === c
  ? 'bg-[var(--color-primary)] text-white'
  : 'bg-slate-800 text-slate-500 hover:text-slate-300 border border-slate-700'
  )}
  >
  {c}
  </button>
  ))}
  </div>
  </CollapsibleFilters>

  {/* Table */}
  <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden">
  <div className="overflow-x-auto">
  <table className="w-full text-sm">
  <thead className="border-b border-slate-700">
  <tr className="text-xs text-slate-500 uppercase tracking-wider">
  <th className="text-left px-5 py-3 font-medium">Ingredient</th>
  <th className="text-left px-4 py-3 font-medium">Category</th>
  <th className="text-right px-4 py-3 font-medium">Current Stock</th>
  <th className="text-left px-4 py-3 font-medium w-36">Level</th>
  <th className="text-center px-4 py-3 font-medium">Status</th>
  <th className="text-left px-4 py-3 font-medium">Supplier</th>
  <th className="text-center px-4 py-3 font-medium">Actions</th>
  </tr>
  </thead>
  <tbody className="divide-y divide-slate-700/50">
  {paged.map((ing) => {
  const status = getStockStatus(ing);
  const cfg = statusConfig[status];
  const pct = Math.min(100, Math.round((ing.stock / (ing.warningThreshold * 1.5)) * 100));
  const supplier = suppliers.find((s) => s.supplierId === ing.supplierId);
  return (
  <tr key={ing.id} className={clsx(
  'hover:bg-slate-700/20 transition-colors',
  status === 'critical' && 'bg-rose-500/5'
  )}>
  <td className="px-5 py-3">
  <p className="font-semibold text-white">{ing.name}</p>
  <p className="text-xs text-slate-500">Php{ing.costPerUnit}/unit</p>
  </td>
  <td className="px-4 py-3 text-slate-400">{ing.category}</td>
  <td className="px-4 py-3 text-right">
  <span className={clsx('font-bold', status === 'critical' ? 'text-rose-400' : status === 'warning' ? 'text-yellow-400' : 'text-white')}>
  {ing.stock}
  </span>
  <span className="text-slate-500 text-xs ml-1">{ing.unit}</span>
  </td>
  <td className="px-4 py-3">
  <div className="w-full bg-slate-700 rounded-full h-1.5">
  <div
  className={clsx('h-1.5 rounded-full transition-all', cfg.barColor)}
  style={{ width: `${pct}%` }}
  />
  </div>
  <p className="text-xs text-slate-600 mt-1">Min: {ing.criticalThreshold} {ing.unit}</p>
  </td>
  <td className="px-4 py-3 text-center">
  <Badge variant={cfg.badge} size="sm">{cfg.label}</Badge>
  </td>
  <td className="px-4 py-3 text-slate-400 text-xs">{supplier?.supplierName ?? ''}</td>
  <td className="px-4 py-3">
  <div className="flex justify-center gap-2">
  <button
  onClick={() => setEditTarget(ing)}
  className="p-1.5 rounded-lg text-slate-500 hover:text-[var(--color-primary)] hover:bg-slate-700 transition-colors"
  title="Edit ingredient"
  >
  <Edit2 size={14} />
  </button>
  <button
  onClick={() => setAdjustTarget(ing)}
  className="p-1.5 rounded-lg text-slate-500 hover:text-amber-400 hover:bg-slate-700 transition-colors"
  title="Adjust stock"
  >
  <Sliders size={14} />
  </button>
  </div>
  </td>
  </tr>
  );
  })}
  </tbody>
  </table>
  {filtered.length === 0 && (
  <EmptyState icon={<i className="fa-solid fa-box-open text-4xl" style={{ color: 'var(--text-muted)' }} aria-hidden />} title="No ingredients found" description="Try adjusting your search or add a new ingredient." />
  )}
  {total > 0 && (
  <div className="px-4 py-3">
  <Pagination page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} total={total} totalPages={totalPages} />
  </div>
  )}
  </div>
  </div>

  {/* Ingredient Modal */}
  {editTarget !== null && (
  <IngredientModal
  ingredient={editTarget?.id ? editTarget : undefined}
  suppliers={suppliers}
  onSave={handleSave}
  onClose={() => setEditTarget(null)}
  />
  )}

  {/* Adjust Stock Modal */}
  {adjustTarget !== null && (
  <AdjustStockModal
  ingredient={adjustTarget}
  adjustMut={adjustMut}
  onClose={() => setAdjustTarget(null)}
  />
  )}
  </div>
  );
};
