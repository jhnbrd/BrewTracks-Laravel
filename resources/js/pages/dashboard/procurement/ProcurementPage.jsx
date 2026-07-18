// --- Procurement Page ------------------------------------------------------

import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSuppliers, useCreateSupplier, useUpdateSupplier, usePurchaseOrders, useCreatePO, useReceivePO, useCancelPO, useIngredients } from '../../../hooks/useApi';
import { useAlertStore } from '../../../store/useAlertStore';
import { Badge, Button, SectionHeader, Modal, Input, Select, Card } from '../../../components/ui/index';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { Plus, Truck, Phone, Mail, MapPin, Calendar, CheckCircle2, Clock, Package, Search, Edit2, Trash2, X } from 'lucide-react';
import { clsx } from 'clsx';

const INITIAL_POS = [
  { id: 'PO-001', supplierId: 'sup-001', supplier: 'Benguet Coffee Co.', items: 'Espresso Beans 2kg, Matcha Powder 500g', total: 1850, status: 'pending', date: '2026-04-09', dueDate: '2026-04-11', notes: '' },
  { id: 'PO-002', supplierId: 'sup-002', supplier: 'FreshFarm Dairy', items: 'Whole Milk 10L, Oat Milk 5L, Heavy Cream 2L', total: 680, status: 'received', date: '2026-04-07', dueDate: '2026-04-08', notes: '' },
  { id: 'PO-003', supplierId: 'sup-003', supplier: 'SweetLeaf Syrup Traders', items: 'Caramel Syrup 2L, Vanilla Syrup 2L', total: 920, status: 'pending', date: '2026-04-10', dueDate: '2026-04-13', notes: '' },
];

// --- Create PO Modal ------------------------------------------------------
const POModal = ({ suppliers, ingredients, onSave, onClose }) => {
  const [form, setForm] = useState({
  supplierId: '', dueDate: '', notes: '',
  items: [{ ingredientId: '', quantity: '', unit: 'g' }],
  });
  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }));
  const updateItem = (i, f, v) => {
  const next = [...form.items];
  next[i] = { ...next[i], [f]: v };
  setForm((p) => ({ ...p, items: next }));
  };
  const addItem = () => setForm((p) => ({ ...p, items: [...p.items, { ingredientId: '', quantity: '', unit: 'g' }] }));
  const removeItem = (i) => setForm((p) => ({ ...p, items: p.items.filter((_, idx) => idx !== i) }));

  const handleSave = () => {
  if (!form.supplierId) return;
  const validItems = form.items.filter((item) => item.ingredientId && item.quantity);
  if (validItems.length === 0) return;
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD (DateOnly compatible)
  onSave({
  supplierId: Number(form.supplierId),
  orderDate: today,
  expectedDeliveryDate: form.dueDate || null,
  notes: form.notes || null,
  items: validItems.map((item) => ({
  ingredientId: Number(item.ingredientId),
  quantityOrdered: Number(item.quantity),
  unitCost: 0,
  })),
  });
  };

  return (
  <Modal isOpen onClose={onClose} title="Create Purchase Order" size="lg">
  <div className="p-5 space-y-4">
  <Select label="Supplier *" value={form.supplierId} onChange={(e) => update('supplierId', e.target.value)}>
  <option value="">Select supplier</option>
  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
  </Select>
  <div className="grid grid-cols-2 gap-4">
  <Input label="Expected Delivery Date" type="date" value={form.dueDate} onChange={(e) => update('dueDate', e.target.value)} />
  <Input label="Notes" placeholder="Optional notes..." value={form.notes} onChange={(e) => update('notes', e.target.value)} />
  </div>
  <div>
  <div className="flex items-center justify-between mb-2">
  <label className="block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Items to Order</label>
  <button onClick={addItem} className="text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>+ Add Item</button>
  </div>
  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
  {form.items.map((item, i) => (
  <div key={i} className="flex gap-2 items-center">
  <select
  className="flex-1 input-base text-sm"
  value={item.ingredientId}
  onChange={(e) => updateItem(i, 'ingredientId', e.target.value)}
  >
  <option value="">Select ingredient</option>
  {ingredients.map((ing) => <option key={ing.id} value={ing.id}>{ing.name}</option>)}
  </select>
  <input
  type="number" placeholder="Qty" className="w-20 input-base text-sm"
  value={item.quantity} onChange={(e) => updateItem(i, 'quantity', e.target.value)}
  />
  <select className="w-16 input-base text-sm" value={item.unit} onChange={(e) => updateItem(i, 'unit', e.target.value)}>
  {['g', 'kg', 'ml', 'L', 'pcs'].map((u) => <option key={u}>{u}</option>)}
  </select>
  {form.items.length > 1 && (
  <button onClick={() => removeItem(i)} className="p-1 rounded hover:opacity-70" style={{ color: 'var(--text-muted)' }}><X size={14} /></button>
  )}
  </div>
  ))}
  </div>
  </div>
  <div className="flex gap-3 pt-2">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button variant="brand" size="md" onClick={handleSave} className="flex-1" disabled={!form.supplierId}>Create Purchase Order</Button>
  </div>
  </div>
  </Modal>
  );
};

// --- Supplier Modal --------------------------------------------------------
const SupplierModal = ({ supplier, onSave, onClose }) => {
  const isEdit = !!supplier?.id;
  const [form, setForm] = useState(supplier ?? { name: '', contact: '', email: '', phone: '', address: '', category: '', deliveryDays: [], isActive: true, isWalkIn: false });
  const upd = (f, v) => setForm((p) => ({ ...p, [f]: v }));
  return (
  <Modal isOpen onClose={onClose} title={isEdit ? 'Edit Supplier' : 'Add Supplier'} size="md">
  <div className="p-5 space-y-4">
  <div className="grid grid-cols-2 gap-4">
  <Input label="Supplier Name *" value={form.name} onChange={(e) => upd('name', e.target.value)} />
  <Input label="Category" placeholder="e.g. Coffee, Dairy" value={form.category} onChange={(e) => upd('category', e.target.value)} />
  </div>
  <div className="grid grid-cols-2 gap-4">
  <Input label="Contact Person" value={form.contact} onChange={(e) => upd('contact', e.target.value)} />
  <Input label="Phone" value={form.phone} onChange={(e) => upd('phone', e.target.value)} />
  </div>
  <Input label="Email" type="email" value={form.email} onChange={(e) => upd('email', e.target.value)} />
  <Input label="Address" value={form.address} onChange={(e) => upd('address', e.target.value)} />
  <div className="flex gap-3 pt-2">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button variant="brand" size="md" onClick={() => form.name && onSave(form)} className="flex-1">{isEdit ? 'Save Changes' : 'Add Supplier'}</Button>
  </div>
  </div>
  </Modal>
  );
};

export const ProcurementPage = () => {
  const { success, warning } = useAlertStore();
  const location = useLocation();
  const { data: posData } = usePurchaseOrders();
  const { data: suppliersData } = useSuppliers();
  const receivePO = useReceivePO();
  const cancelPO = useCancelPO();
  const createSupplierMut = useCreateSupplier();
  const updateSupplierMut = useUpdateSupplier();

  const pos = (posData?.items ?? posData ?? []).map(p => ({
  id: p.purchaseOrderId ?? p.id, supplierId: p.supplierId,
  supplier: p.supplierName ?? p.supplier, items: p.itemsSummary ?? p.items ?? '',
  total: p.totalAmount ?? p.total ?? 0, status: p.status ?? 'pending',
  date: (p.createdAt ?? p.date ?? '').slice(0, 10),
  dueDate: (p.expectedDeliveryDate ?? p.dueDate ?? '').slice(0, 10),
  notes: p.notes ?? '',
  }));
  const suppliers = (suppliersData?.items ?? suppliersData ?? []).map(s => ({
  id: s.supplierId, supplierId: s.supplierId,
  name: s.supplierName ?? s.name, contact: s.contactPerson ?? s.contact ?? '',
  email: s.email ?? '', phone: s.phone ?? '',
  address: s.address ?? '', category: s.category ?? '',
  deliveryDays: s.deliveryDays ?? [], isActive: s.isActive ?? true,
  }));
  const createPO = useCreatePO();
  const { data: ingredientsData } = useIngredients();
  const ingredients = (ingredientsData?.items ?? ingredientsData ?? []).map(i => ({ id: i.ingredientId, name: i.ingredientName }));
  const [showPOModal, setShowPOModal] = useState(false);
  const [supplierModal, setSupplierModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [activeTab, setActiveTab] = useState(() => location.pathname.endsWith('/suppliers') ? 'suppliers' : 'orders');
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState({ start: null, end: null });

  const filteredPOs = pos.filter((po) => {
  const matchSearch = !search ||
  (po.id ?? '').toLowerCase().includes(search.toLowerCase()) ||
  (po.supplier ?? '').toLowerCase().includes(search.toLowerCase());
  const matchDate = !dateRange.start || !dateRange.end ||
  (po.date >= dateRange.start.toISOString().slice(0, 10) && po.date <= dateRange.end.toISOString().slice(0, 10));
  return matchSearch && matchDate;
  });

  const { page, setPage, pageSize, setPageSize, totalPages, paged, total } = usePagination(filteredPOs);

  const statusCfg = {
  pending: { variant: 'warning', label: 'Pending' },
  received: { variant: 'success', label: 'Received' },
  cancelled: { variant: 'danger', label: 'Cancelled' },
  };

  const handleCreatePO = async (payload) => {
  await createPO.mutateAsync(payload);
  setShowPOModal(false);
  success('Purchase Order Created', 'New purchase order submitted.');
  };

  const handleMarkReceived = async (po) => {
  await receivePO.mutateAsync(po.id);
  success('Marked as Received', `${po.id} from ${po.supplier}`);
  };

  const handleCancelPO = async (po) => {
  if (!window.confirm(`Cancel purchase order ${po.poNumber ?? po.id}? This cannot be undone.`)) return;
  try {
    await cancelPO.mutateAsync(po.purchaseOrderId ?? po.id);
  } catch {
    // error toast handled by mutation onError
  }
  };

  const handleSaveSupplier = async (form) => {
  if (form.supplierId ?? form.id) {
  await updateSupplierMut.mutateAsync({ id: form.supplierId ?? form.id, supplierName: form.name, contactPerson: form.contact, email: form.email, phone: form.phone, address: form.address, category: form.category });
  success('Supplier Updated', form.name);
  } else {
  await createSupplierMut.mutateAsync({ supplierName: form.name, contactPerson: form.contact, email: form.email, phone: form.phone, address: form.address, category: form.category });
  success('Supplier Added', form.name);
  }
  setSupplierModal(null);
  };

  const handleDeleteSupplier = (sup) => {
  setDeleteConfirm(null);
  warning('Supplier Removed', sup.name);
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Procurement"
  subtitle="Manage suppliers and purchase orders"
  actions={
  activeTab === 'orders'
  ? <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowPOModal(true)}>New Purchase Order</Button>
  : <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setSupplierModal({})}>Add Supplier</Button>
  }
  />

  {/* Tabs */}
  <div className="flex gap-2 border-b" style={{ borderColor: 'var(--surface-border)' }}>
  {[
  { id: 'orders', label: 'Purchase Orders', icon: Package },
  { id: 'suppliers', label: 'Supplier Directory', icon: Truck },
  ].map(({ id, label, icon: Icon }) => (
  <button
  key={id}
  onClick={() => setActiveTab(id)}
  className={clsx(
  'flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors',
  activeTab === id
  ? 'border-[var(--color-primary)]'
  : 'border-transparent hover:opacity-70'
  )}
  style={{ color: activeTab === id ? 'var(--color-primary)' : 'var(--text-muted)' }}
  >
  <Icon size={14} /> {label}
  </button>
  ))}
  </div>

  {/* Orders Tab */}
  {activeTab === 'orders' && (
  <>
  <DashboardDateRange onChange={(r) => setDateRange({ start: r.start, end: r.end })} />
  <div className="relative max-w-xs">
  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
  <input
  type="text" placeholder="Search PO # or supplier..."
  value={search} onChange={(e) => setSearch(e.target.value)}
  className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  </div>
  <div className="table-container">
  <table>
  <thead>
  <tr>
  <th>PO #</th>
  <th>Supplier</th>
  <th className="hidden md:table-cell">Items</th>
  <th>Due Date</th>
  <th className="text-right">Total</th>
  <th className="text-center">Status</th>
  <th className="text-center">Actions</th>
  </tr>
  </thead>
  <tbody>
  {paged.map((po) => {
  const cfg = statusCfg[po.status] ?? { variant: 'default', label: po.status };
  return (
  <tr key={po.id}>
  <td className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>{po.id}</td>
  <td className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{po.supplier}</td>
  <td className="hidden md:table-cell text-xs max-w-48 truncate" style={{ color: 'var(--text-muted)' }}>{po.items}</td>
  <td className="text-xs" style={{ color: 'var(--text-muted)' }}>{po.dueDate}</td>
  <td className="text-right font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Php{po.total.toLocaleString()}</td>
  <td className="text-center"><Badge variant={cfg.variant} size="sm">{cfg.label}</Badge></td>
  <td className="text-center">
  <div className="flex justify-center gap-1">
  {po.status === 'pending' && (
  <>
  <button
  onClick={() => handleMarkReceived(po)}
  className="px-2 py-1 rounded-lg text-xs font-semibold transition-colors"
  style={{ background: 'var(--color-success-bg)', color: 'var(--color-success)' }}
  title="Mark Received"
  >
  <CheckCircle2 size={13} />
  </button>
  <button
  onClick={() => handleCancelPO(po)}
  className="px-2 py-1 rounded-lg text-xs font-semibold transition-colors"
  style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}
  title="Cancel PO"
  >
  <X size={13} />
  </button>
  </>
  )}
  </div>
  </td>
  </tr>
  );
  })}
  {filteredPOs.length === 0 && (
  <tr><td colSpan={7} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>No purchase orders found.</td></tr>
  )}
  </tbody>
  </table>
  {total > 0 && (
  <div className="px-4 py-3">
  <Pagination page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} total={total} totalPages={totalPages} />
  </div>
  )}
  </div>
  </>
  )}

  {/* Suppliers Tab */}
  {activeTab === 'suppliers' && (
  <div className="grid md:grid-cols-2 gap-4">
  {suppliers.map((s) => (
  <Card key={s.id} className="relative">
  <div className="flex items-start justify-between mb-3">
  <div>
  <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{s.name}</h3>
  <Badge variant="info" size="xs" className="mt-1">{s.category}</Badge>
  </div>
  <div className="flex items-center gap-2">
  <Badge variant={s.isActive ? 'success' : 'danger'} size="xs">{s.isActive ? 'Active' : 'Inactive'}</Badge>
  </div>
  </div>
  <div className="space-y-1.5 text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
  {s.contact && <p className="flex items-center gap-2"> {s.contact}</p>}
  {s.phone && <p className="flex items-center gap-2"><Phone size={12} />{s.phone}</p>}
  {s.email && <p className="flex items-center gap-2"><Mail size={12} />{s.email}</p>}
  <p className="flex items-center gap-2"><MapPin size={12} />{s.address}</p>
  {s.deliveryDays?.length > 0 && (
  <p className="flex items-center gap-2"><Calendar size={12} />Delivers: {s.deliveryDays.join(', ')}</p>
  )}
  {s.isWalkIn && <p className="text-amber-400 text-xs"> Walk-in purchase</p>}
  </div>
  <div className="flex gap-2">
  <Button variant="outline" size="xs" leftIcon={<Edit2 size={11} />} onClick={() => setSupplierModal(s)}>Edit</Button>
  <Button variant="ghost" size="xs" leftIcon={<Trash2 size={11} />} className="text-rose-400 hover:text-rose-300" onClick={() => setDeleteConfirm(s)}>Remove</Button>
  </div>
  </Card>
  ))}
  </div>
  )}

  {/* Modals */}
  {showPOModal && <POModal suppliers={suppliers} ingredients={ingredients} onSave={handleCreatePO} onClose={() => setShowPOModal(false)} />}
  {supplierModal !== null && <SupplierModal supplier={supplierModal?.id ? supplierModal : null} onSave={handleSaveSupplier} onClose={() => setSupplierModal(null)} />}

  {/* Delete confirm */}
  {deleteConfirm && (
  <div className="modal-backdrop">
  <div className="modal-panel modal-sm">
  <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>Remove Supplier?</h3>
  <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>
  Are you sure you want to remove <strong style={{ color: 'var(--text-primary)' }}>{deleteConfirm.name}</strong>? This cannot be undone.
  </p>
  <div className="flex gap-3">
  <Button variant="outline" size="md" onClick={() => setDeleteConfirm(null)} className="flex-1">Cancel</Button>
  <Button variant="danger" size="md" onClick={() => handleDeleteSupplier(deleteConfirm)} className="flex-1">Remove</Button>
  </div>
  </div>
  </div>
  )}
  </div>
  );
};
