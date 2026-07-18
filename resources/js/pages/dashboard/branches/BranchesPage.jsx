// --- Branches Page --------------------------------------------------------

import { useState } from 'react';
import { useTenantStore } from '../../../store/useTenantStore';
import { useAlertStore } from '../../../store/useAlertStore';
import { useBranches, useCreateBranch, useUpdateBranch, useDeleteBranch } from '../../../hooks/useApi';
import { Card, Badge, Button, SectionHeader, Modal, Input } from '../../../components/ui/index';
import { MapPin, Plus, GitBranch, Lock, Edit2, Trash2, Phone, Clock, User } from 'lucide-react';

const EMPTY_FORM = { name: '', address: '', phone: '', manager: '', openTime: '7:00 AM', closeTime: '9:00 PM', isMain: false };

// --- Branch Modal ---------------------------------------------------------
const BranchModal = ({ branch, onSave, onClose }) => {
  const isNew = !branch;
  const [form, setForm] = useState(branch ?? EMPTY_FORM);
  const upd = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  return (
  <Modal isOpen onClose={onClose} title={isNew ? 'Add New Branch' : `Edit: ${branch.name}`} size="md">
  <div className="p-5 space-y-4">
  <Input label="Branch Name *" placeholder="e.g. Eastwood Branch" value={form.name} onChange={upd('name')} />
  <Input label="Address *" placeholder="Full address" value={form.address} onChange={upd('address')} />
  <div className="grid grid-cols-2 gap-4">
  <Input label="Phone" placeholder="+63 9XX XXX XXXX" value={form.phone} onChange={upd('phone')} />
  <Input label="Branch Manager" placeholder="Full name" value={form.manager} onChange={upd('manager')} />
  </div>
  <div className="grid grid-cols-2 gap-4">
  <Input label="Opening Time" value={form.openTime} onChange={upd('openTime')} />
  <Input label="Closing Time" value={form.closeTime} onChange={upd('closeTime')} />
  </div>
  {!branch?.isMain && (
  <label className="flex items-center gap-3 cursor-pointer">
  <input
  type="checkbox"
  checked={form.isMain}
  onChange={(e) => setForm((p) => ({ ...p, isMain: e.target.checked }))}
  className="w-4 h-4 accent-[var(--color-primary)]"
  />
  <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Set as main branch</span>
  </label>
  )}
  <div className="flex gap-3 pt-2">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button
  variant="brand" size="md"
  onClick={() => form.name && form.address && onSave(form)}
  className="flex-1"
  disabled={!form.name || !form.address}
  >
  {isNew ? 'Add Branch' : 'Save Changes'}
  </Button>
  </div>
  </div>
  </Modal>
  );
};

// --- Branch Card ----------------------------------------------------------
const BranchCard = ({ branch, onEdit, onDelete }) => (
  <Card hover className="flex flex-col gap-3">
  <div className="flex items-start justify-between">
  <div>
  <div className="flex items-center gap-2 mb-1">
  <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{branch.name}</h3>
  {branch.isMain && <Badge variant="primary" size="xs">Main</Badge>}
  </div>
  </div>
  <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center shrink-0">
  <GitBranch size={18} className="text-white" />
  </div>
  </div>

  <div className="space-y-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
  {branch.address && (
  <p className="flex items-start gap-2">
  <MapPin size={12} className="mt-0.5 shrink-0" />
  <span>{branch.address}</span>
  </p>
  )}
  {branch.phone && (
  <p className="flex items-center gap-2">
  <Phone size={12} className="shrink-0" />
  <span>{branch.phone}</span>
  </p>
  )}
  {branch.manager && (
  <p className="flex items-center gap-2">
  <User size={12} className="shrink-0" />
  <span>{branch.manager}</span>
  </p>
  )}
  {branch.openTime && branch.closeTime && (
  <p className="flex items-center gap-2">
  <Clock size={12} className="shrink-0" />
  <span>{branch.openTime} - {branch.closeTime}</span>
  </p>
  )}
  </div>

  <div className="flex gap-2 mt-auto pt-2" style={{ borderTop: '1px solid var(--surface-border)' }}>
  <Button variant="outline" size="xs" leftIcon={<Edit2 size={12} />} onClick={() => onEdit(branch)}>Edit</Button>
  {!branch.isMain && (
  <Button variant="ghost" size="xs" leftIcon={<Trash2 size={12} />} className="text-rose-400 hover:text-rose-300" onClick={() => onDelete(branch)}>
  Remove
  </Button>
  )}
  </div>
  </Card>
);

// --- Main Page ------------------------------------------------------------
export const BranchesPage = () => {
  const { tenant } = useTenantStore();
  const { success, warning } = useAlertStore();
  const isFranchise = tenant?.tier === 'franchise';

  const { data: branchesData } = useBranches();
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();
  const deleteBranchMut = useDeleteBranch();

  const branches = (branchesData?.items ?? branchesData ?? []).map(b => ({
  id: b.branchId, branchId: b.branchId,
  name: b.branchName, address: b.address ?? '',
  phone: b.phone ?? '', manager: b.managerName ?? '',
  openTime: b.openTime ?? '7:00 AM', closeTime: b.closeTime ?? '9:00 PM',
  isMain: b.isMain ?? false,
  }));

  const [showAdd, setShowAdd] = useState(false);
  const [editBranch, setEditBranch] = useState(null);
  const [deleteBranch, setDeleteBranch] = useState(null);

  const handleAdd = async (form) => {
  await createBranch.mutateAsync({ branchName: form.name, address: form.address, phone: form.phone, managerName: form.manager, isMain: form.isMain });
  setShowAdd(false);
  success('Branch Added', `${form.name} has been added.`);
  };

  const handleEdit = async (form) => {
  await updateBranch.mutateAsync({ id: editBranch.branchId ?? editBranch.id, branchName: form.name, address: form.address, phone: form.phone, managerName: form.manager, isMain: form.isMain });
  setEditBranch(null);
  success('Branch Updated', `${form.name} has been updated.`);
  };

  const handleDelete = async () => {
  if (!deleteBranch) return;
  await deleteBranchMut.mutateAsync(deleteBranch.branchId ?? deleteBranch.id);
  warning('Branch Removed', `${deleteBranch.name} has been removed.`);
  setDeleteBranch(null);
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Branch Management"
  subtitle={`${branches.length} location${branches.length !== 1 ? 's' : ''}  ·  ${tenant?.name ?? 'Your Cafe'}`}
  actions={
  isFranchise && (
  <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowAdd(true)}>
  Add Branch
  </Button>
  )
  }
  />

  {!isFranchise ? (
  <div className="flex flex-col items-center justify-center py-20 text-center">
  <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
  <Lock size={28} className="text-violet-400" />
  </div>
  <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Franchise Feature</h3>
  <p className="text-sm max-w-sm mb-6" style={{ color: 'var(--text-muted)' }}>
  Branch management is only available on the <strong className="text-violet-400">Franchise</strong> plan.
  Upgrade to manage multiple locations from one dashboard.
  </p>
  <Button variant="brand" size="md">Upgrade to Franchise  Php 3,499/branch/mo</Button>
  </div>
  ) : (
  <>
  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
  {branches.map((branch) => (
  <BranchCard
  key={branch.id}
  branch={branch}
  onEdit={setEditBranch}
  onDelete={setDeleteBranch}
  />
  ))}
  {/* Add branch tile */}
  <button
  onClick={() => setShowAdd(true)}
  className="rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 py-10 transition-colors hover:border-[var(--color-primary)]"
  style={{ borderColor: 'var(--surface-border)', color: 'var(--text-muted)' }}
  >
  <Plus size={22} />
  <span className="text-sm font-semibold">Add Branch</span>
  </button>
  </div>

  {/* Summary bar */}
  <div className="rounded-2xl p-4 grid grid-cols-3 gap-4 text-center" style={{ background: 'var(--surface-card)', border: '1px solid var(--surface-border)' }}>
  <div>
  <p className="text-2xl font-black" style={{ color: 'var(--color-primary)' }}>{branches.length}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Branches</p>
  </div>
  <div>
  <p className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>{branches.filter((b) => !b.isMain).length}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Sub-branches</p>
  </div>
  <div>
  <p className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>1</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Main Branch</p>
  </div>
  </div>
  </>
  )}

  {showAdd && <BranchModal onSave={handleAdd} onClose={() => setShowAdd(false)} />}
  {editBranch && <BranchModal branch={editBranch} onSave={handleEdit} onClose={() => setEditBranch(null)} />}

  {deleteBranch && (
  <Modal isOpen onClose={() => setDeleteBranch(null)} title="Remove Branch" size="sm">
  <div className="p-5 space-y-4">
  <p style={{ color: 'var(--text-secondary)' }}>
  Remove <strong style={{ color: 'var(--text-primary)' }}>{deleteBranch.name}</strong>? This cannot be undone.
  </p>
  <div className="flex gap-3">
  <Button variant="outline" size="md" onClick={() => setDeleteBranch(null)} className="flex-1">Cancel</Button>
  <Button variant="danger" size="md" onClick={handleDelete} className="flex-1">Remove Branch</Button>
  </div>
  </div>
  </Modal>
  )}
  </div>
  );
};
