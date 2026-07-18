// ─── User Management & Role Builder ──────────────────────────────────────

import { useState } from 'react';
import { useUsers, useCreateUser, useUpdateUser, useDeactivateUser, useUnlockUser } from '../../../hooks/useApi';
import { ALL_ROLES, ALL_PERMISSIONS, ROLE_PRESETS, mockCustomRoles } from '../../../data/mockRoles';
import { Badge, Button, SectionHeader, Modal, Input, Select, Card, Avatar } from '../../../components/ui/index';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { useAlertStore } from '../../../store/useAlertStore';
import { clsx } from 'clsx';
import { Plus, Edit2, Trash2, Shield, UserPlus, Users, Check, Lock, Search } from 'lucide-react';

// ─── Invite Staff Modal ────────────────────────────────────────────────────
const InviteModal = ({ onSave, onClose }) => {
    const [form, setForm] = useState({ name: '', email: '', role: '', branch: 'Katipunan Main' });
    const upd = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
    return (
        <Modal isOpen onClose={onClose} title="Invite Staff Member" size="md">
            <div className="p-5 space-y-4">
                <Input label="Full Name *" placeholder="e.g. Rico Santos" value={form.name} onChange={upd('name')} />
                <Input label="Email Address *" type="email" placeholder="rico@yourcafe.ph" value={form.email} onChange={upd('email')} />
                <Select label="Assign Role *" value={form.role} onChange={upd('role')}>
                    <option value="">Select a role</option>
                    {ALL_ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </Select>
                <Select label="Branch" value={form.branch} onChange={upd('branch')}>
                    <option>Katipunan Main</option>
                    <option>BGC Outlet</option>
                </Select>
                <div className="rounded-xl px-4 py-3 text-sm" style={{ background: 'var(--color-info-bg, rgb(14 165 233 / 0.1))', border: '1px solid rgb(14 165 233 / 0.2)', color: '#7dd3fc' }}>
                    📧 An invitation email will be sent via SendGrid with a secure onboarding link.
                </div>
                <div className="flex gap-3 pt-1">
                    <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
                    <Button
                        variant="brand" size="md"
                        onClick={() => form.name && form.email && form.role && onSave(form)}
                        className="flex-1" leftIcon={<UserPlus size={14} />}
                        disabled={!form.name || !form.email || !form.role}
                    >
                        Send Invite
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

// ─── Edit Staff Modal ──────────────────────────────────────────────────────
const EditStaffModal = ({ emp, onSave, onClose }) => {
    const [form, setForm] = useState({
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        phone: emp.phone ?? '',
        role: emp.role,
        roleName: emp.roleName,
        status: emp.status,
    });
    const upd = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
    return (
        <Modal isOpen onClose={onClose} title={`Edit: ${emp.firstName} ${emp.lastName}`} size="md">
            <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <Input label="First Name *" value={form.firstName} onChange={upd('firstName')} />
                    <Input label="Last Name *" value={form.lastName} onChange={upd('lastName')} />
                </div>
                <Input label="Email Address *" type="email" value={form.email} onChange={upd('email')} />
                <Input label="Phone" value={form.phone} onChange={upd('phone')} />
                <Select label="Assign Role *" value={form.role} onChange={(e) => {
                    const found = ALL_ROLES.find((r) => r.id === e.target.value);
                    setForm((p) => ({ ...p, role: e.target.value, roleName: found?.name ?? p.roleName }));
                }}>
                    {ALL_ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </Select>
                <Select label="Status" value={form.status} onChange={upd('status')}>
                    <option value="active">Active</option>
                    <option value="on_leave">On Leave</option>
                    <option value="inactive">Inactive</option>
                </Select>
                <div className="flex gap-3 pt-2">
                    <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
                    <Button variant="brand" size="md" onClick={() => onSave({ ...emp, ...form })} className="flex-1">Save Changes</Button>
                </div>
            </div>
        </Modal>
    );
};

// ─── Role Builder Modal ────────────────────────────────────────────────────
const RoleBuilderModal = ({ role, onSave, onClose }) => {
    const isNew = !role;
    const [roleName, setRoleName] = useState(role?.name ?? '');
    const [permissions, setPermissions] = useState(new Set(role?.permissions ?? []));

    const togglePerm = (key) => {
        const next = new Set(permissions);
        next.has(key) ? next.delete(key) : next.add(key);
        setPermissions(next);
    };

    const grouped = Object.entries(ALL_PERMISSIONS).reduce((acc, [key, perm]) => {
        (acc[perm.module] = acc[perm.module] ?? []).push([key, perm]);
        return acc;
    }, {});

    return (
        <Modal isOpen onClose={onClose} title={isNew ? 'Create Custom Role' : `Edit Role: ${role.name}`} size="lg">
            <div className="p-5 space-y-5">
                <Input
                    label="Role Name *"
                    placeholder="e.g. Senior Barista"
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                />
                <div>
                    <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>Module Permissions</p>
                    {Object.entries(grouped).map(([module, perms]) => (
                        <div key={module} className="mb-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Shield size={12} className="text-[var(--color-primary)]" />
                                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{module}</p>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pl-4">
                                {perms.map(([key, perm]) => (
                                    <button
                                        key={key}
                                        onClick={() => togglePerm(key)}
                                        className={clsx(
                                            'flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium text-left transition-all duration-150',
                                            permissions.has(key)
                                                ? 'border-[var(--color-primary)]/50 bg-[var(--color-primary)]/10 text-white'
                                                : 'border-slate-700 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                                        )}
                                    >
                                        <div className={clsx(
                                            'w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border',
                                            permissions.has(key)
                                                ? 'bg-[var(--color-primary)] border-[var(--color-primary)]'
                                                : 'border-slate-600'
                                        )}>
                                            {permissions.has(key) && <Check size={10} className="text-white" />}
                                        </div>
                                        {perm.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex gap-3 pt-4" style={{ borderTop: '1px solid var(--surface-border)' }}>
                    <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
                    <Button
                        variant="brand" size="md"
                        onClick={() => roleName && onSave({ ...(role ?? {}), name: roleName, permissions: [...permissions] })}
                        className="flex-1"
                        disabled={!roleName}
                    >
                        {isNew ? 'Create Role' : 'Save Changes'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

// ─── Main Users Page ──────────────────────────────────────────────────────
export const UsersPage = () => {
    const { success, warning } = useAlertStore();
    const [activeTab, setActiveTab] = useState('staff');
    const [showInvite, setShowInvite] = useState(false);
    const [roleModal, setRoleModal] = useState(null);
    const [editStaff, setEditStaff] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteRoleId, setDeleteRoleId] = useState(null);
    const [search, setSearch] = useState('');
    const [customRoles, setCustomRoles] = useState(mockCustomRoles);

    const { data: usersData } = useUsers();
    const createUser = useCreateUser();
    const updateUser = useUpdateUser();
    const deactivateUser = useDeactivateUser();
    const unlockUser = useUnlockUser();

    const rawUsers = usersData?.items ?? usersData ?? [];
    const staff = rawUsers.map(u => ({
        id: u.userId, userId: u.userId,
        firstName: u.fullName?.split(' ')[0] ?? '',
        lastName: u.fullName?.split(' ').slice(1).join(' ') ?? '',
        email: u.email, phone: u.phone ?? '',
        role: u.roleName, roleName: u.roleName,
        status: u.isActive ? 'active' : 'inactive',
        lockedUntil: u.lockedUntil,
        failedLoginAttempts: u.failedLoginAttempts ?? 0,
    }));

    const statusVariant = { active: 'success', on_leave: 'warning', inactive: 'danger' };

    const handleInvite = async (form) => {
        await createUser.mutateAsync({
            fullName: form.name, email: form.email, roleName: form.role,
            password: 'Temp1234!', branchId: 1,
        });
        setShowInvite(false);
        success('Staff Invited', `${form.name} has been added.`);
    };

    const handleEditStaff = async (updated) => {
        await updateUser.mutateAsync({ id: updated.userId ?? updated.id, fullName: `${updated.firstName} ${updated.lastName}`, roleName: updated.role });
        setEditStaff(null);
    };

    const handleDeleteStaff = async () => {
        if (!deleteTarget) return;
        await deactivateUser.mutateAsync(deleteTarget.userId ?? deleteTarget.id);
        setDeleteTarget(null);
    };

    const handleUnlockStaff = async (emp) => {
        await unlockUser.mutateAsync(emp.userId ?? emp.id);
        success('Account Unlocked', `${emp.firstName} ${emp.lastName} can sign in again.`);
    };

    const handleSaveRole = (role) => {
        const isNew = !role.id;
        const saved = isNew
            ? { ...role, id: `role-custom-${Date.now()}`, description: `Custom: ${role.name}` }
            : role;
        setCustomRoles((prev) => isNew ? [...prev, saved] : prev.map((r) => r.id === saved.id ? saved : r));
        setRoleModal(null);
        success('Role Saved', `${saved.name} has been ${isNew ? 'created' : 'updated'}.`);
    };

    const handleDeleteRole = () => {
        if (!deleteRoleId) return;
        setCustomRoles((prev) => prev.filter((r) => r.id !== deleteRoleId));
        warning('Role Deleted', 'Custom role has been removed.');
        setDeleteRoleId(null);
    };

    const filteredStaff = staff.filter((emp) => {
        const q = search.toLowerCase();
        return !q ||
            `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q) ||
            emp.email.toLowerCase().includes(q) ||
            emp.roleName.toLowerCase().includes(q);
    });

    const { page, setPage, pageSize, setPageSize, totalPages, paged, total } = usePagination(filteredStaff);

    return (
        <div className="space-y-5 page-enter">
            <SectionHeader
                title="User Management"
                subtitle="Manage staff accounts and define role permissions"
                actions={
                    <div className="flex gap-2">
                        {activeTab === 'staff' && (
                            <Button variant="brand" size="sm" leftIcon={<UserPlus size={14} />} onClick={() => setShowInvite(true)}>
                                Invite Staff
                            </Button>
                        )}
                        {activeTab === 'roles' && (
                            <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setRoleModal({})}>
                                Create Role
                            </Button>
                        )}
                    </div>
                }
            />

            {/* Tabs */}
            <div className="flex gap-2" style={{ borderBottom: '1px solid var(--surface-border)' }}>
                {[
                    { id: 'staff', label: 'Staff List', icon: Users },
                    { id: 'roles', label: 'Role Builder', icon: Shield },
                ].map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={clsx(
                            'flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors',
                            activeTab === id
                                ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                                : 'border-transparent text-slate-500 hover:text-slate-300'
                        )}
                    >
                        <Icon size={14} /> {label}
                    </button>
                ))}
            </div>

            {/* Staff List */}
            {activeTab === 'staff' && (
                <div className="space-y-3">
                    <DashboardDateRange onChange={() => { }} />
                    <div className="relative max-w-xs">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search staff..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none"
                            style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
                        />
                    </div>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Staff Member</th>
                                    <th>Role</th>
                                    <th className="hidden md:table-cell">Contact</th>
                                    <th className="hidden lg:table-cell">Branch</th>
                                    <th className="text-center">Status</th>
                                    <th className="text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paged.map((emp) => (
                                    <tr key={emp.id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <Avatar name={`${emp.firstName} ${emp.lastName}`} size="sm" />
                                                <div>
                                                    <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{emp.firstName} {emp.lastName}</p>
                                                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{emp.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td><Badge variant="info" size="sm">{emp.roleName}</Badge></td>
                                        <td className="text-sm hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>{emp.phone}</td>
                                        <td className="text-sm hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>Katipunan Main</td>
                                        <td className="text-center">
                                            {emp.lockedUntil && new Date(emp.lockedUntil) > new Date() ? (
                                                <Badge variant="warning" size="sm">locked</Badge>
                                            ) : (
                                                <Badge variant={statusVariant[emp.status]} size="sm">
                                                    {emp.status.replace('_', ' ')}
                                                </Badge>
                                            )}
                                        </td>
                                        <td>
                                            <div className="flex justify-center gap-2">
                                                {emp.lockedUntil && new Date(emp.lockedUntil) > new Date() && (
                                                    <button
                                                        onClick={() => handleUnlockStaff(emp)}
                                                        className="p-1.5 rounded-lg transition-colors text-amber-400 hover:text-amber-300"
                                                        title="Unlock account"
                                                    >
                                                        <Lock size={13} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => setEditStaff(emp)}
                                                    className="p-1.5 rounded-lg transition-colors"
                                                    style={{ color: 'var(--text-muted)' }}
                                                    title="Edit"
                                                >
                                                    <Edit2 size={13} />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteTarget(emp)}
                                                    className="p-1.5 rounded-lg transition-colors text-rose-400 hover:text-rose-300"
                                                    title="Remove"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {total > 0 && (
                            <div className="px-4 py-3">
                                <Pagination page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} total={total} totalPages={totalPages} />
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Role Builder */}
            {activeTab === 'roles' && (
                <div className="space-y-4">
                    {/* Preset Roles */}
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Lock size={14} className="text-slate-500" />
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Preset Roles (Read-only)</p>
                        </div>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {ROLE_PRESETS.map((role) => (
                                <Card key={role.id} className="border border-slate-700/50">
                                    <div className="flex items-start justify-between mb-2">
                                        <div>
                                            <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{role.name}</p>
                                            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{role.description}</p>
                                        </div>
                                        <Badge variant="outline" size="xs">Preset</Badge>
                                    </div>
                                    <div className="flex flex-wrap gap-1 mt-3">
                                        {role.permissions.slice(0, 4).map((p) => (
                                            <span key={p} className="text-xs bg-slate-700/60 text-slate-400 px-2 py-0.5 rounded-full">
                                                {ALL_PERMISSIONS[p]?.label ?? p}
                                            </span>
                                        ))}
                                        {role.permissions.length > 4 && (
                                            <span className="text-xs text-slate-500">+{role.permissions.length - 4} more</span>
                                        )}
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Custom Roles */}
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Shield size={14} className="text-[var(--color-primary)]" />
                            <p className="text-xs font-bold text-[var(--color-primary)] uppercase tracking-wider">Custom Roles</p>
                        </div>
                        {customRoles.length === 0 ? (
                            <Card className="text-center py-8">
                                <Shield size={28} className="mx-auto text-slate-600 mb-2" />
                                <p className="text-sm text-slate-500">No custom roles yet. Create one above!</p>
                            </Card>
                        ) : (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {customRoles.map((role) => (
                                    <Card key={role.id} hover className="border border-[var(--color-primary)]/20">
                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{role.name}</p>
                                                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{role.description}</p>
                                            </div>
                                            <Badge variant="primary" size="xs">Custom</Badge>
                                        </div>
                                        <div className="flex flex-wrap gap-1 mt-2 mb-3">
                                            {role.permissions.map((p) => (
                                                <span key={p} className="text-xs bg-[var(--color-primary)]/10 text-[var(--color-primary)] px-2 py-0.5 rounded-full">
                                                    {ALL_PERMISSIONS[p]?.label ?? p}
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="xs" onClick={() => setRoleModal(role)} leftIcon={<Edit2 size={12} />}>Edit</Button>
                                            <Button variant="ghost" size="xs" className="text-rose-400 hover:text-rose-300" leftIcon={<Trash2 size={12} />} onClick={() => setDeleteRoleId(role.id)}>Delete</Button>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modals */}
            {showInvite && <InviteModal onSave={handleInvite} onClose={() => setShowInvite(false)} />}
            {editStaff && <EditStaffModal emp={editStaff} onSave={handleEditStaff} onClose={() => setEditStaff(null)} />}
            {roleModal !== null && (
                <RoleBuilderModal
                    role={roleModal?.id ? roleModal : null}
                    onSave={handleSaveRole}
                    onClose={() => setRoleModal(null)}
                />
            )}

            {/* Delete staff confirm */}
            {deleteTarget && (
                <Modal isOpen onClose={() => setDeleteTarget(null)} title="Remove Staff Member" size="sm">
                    <div className="p-5 space-y-4">
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Remove <strong style={{ color: 'var(--text-primary)' }}>{deleteTarget.firstName} {deleteTarget.lastName}</strong> from the team? This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <Button variant="outline" size="md" onClick={() => setDeleteTarget(null)} className="flex-1">Cancel</Button>
                            <Button variant="danger" size="md" onClick={handleDeleteStaff} className="flex-1">Remove</Button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Delete role confirm */}
            {deleteRoleId && (
                <Modal isOpen onClose={() => setDeleteRoleId(null)} title="Delete Custom Role" size="sm">
                    <div className="p-5 space-y-4">
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Delete this custom role? Any staff assigned to it will need to be reassigned.
                        </p>
                        <div className="flex gap-3">
                            <Button variant="outline" size="md" onClick={() => setDeleteRoleId(null)} className="flex-1">Cancel</Button>
                            <Button variant="danger" size="md" onClick={handleDeleteRole} className="flex-1">Delete Role</Button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};
