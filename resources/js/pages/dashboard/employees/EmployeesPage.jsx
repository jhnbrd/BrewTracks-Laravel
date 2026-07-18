// --- Employees Page --------------------------------------------------------
// Full CRUD for employee records. Separate from Users (auth accounts).
// Payroll settings are managed via /app/payroll/employees/:id/settings.

import { useState, useMemo } from 'react';
import {
  useEmployees, useCreateEmployee, useUpdateEmployee, useDeactivateEmployee, useBranches,
} from '../../../hooks/useApi';
import { Badge, Button, Modal, Input, Select } from '../../../components/ui/index';
import { Pagination } from '../../../components/shared/Pagination';
import { clsx } from 'clsx';
import {
  Users, Plus, Edit2, UserX, Search, Loader2, AlertTriangle, RefreshCw,
} from 'lucide-react';

// --- Create / Edit Employee Modal -----------------------------------------
const EmployeeModal = ({ employee, branches, onSave, onClose }) => {
  const isEdit = !!employee;
  const [form, setForm] = useState(employee ?? {
  fullName: '', employeeCode: '', clockInPin: '', position: '',
  department: '', branchId: '', hireDate: '', emergencyContactName: '', emergencyContactPhone: '',
  });
  const upd = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const canSave = form.fullName.trim() && form.employeeCode.trim() && (isEdit || form.clockInPin.trim()) && form.hireDate;

  const handleSubmit = () => {
  if (!canSave) return;
  if (isEdit) {
  onSave({
  fullName: form.fullName.trim(),
  position: form.position || null,
  department: form.department || null,
  branchId: form.branchId ? Number(form.branchId) : null,
  isActive: true,
  emergencyContactName: form.emergencyContactName || null,
  emergencyContactPhone: form.emergencyContactPhone || null,
  });
  } else {
  onSave({
  fullName: form.fullName.trim(),
  employeeCode: form.employeeCode.trim(),
  clockInPin: form.clockInPin.trim(),
  position: form.position || null,
  department: form.department || null,
  branchId: form.branchId ? Number(form.branchId) : null,
  hireDate: form.hireDate,
  emergencyContactName: form.emergencyContactName || null,
  emergencyContactPhone: form.emergencyContactPhone || null,
  });
  }
  };

  return (
  <Modal isOpen onClose={onClose} title={isEdit ? 'Edit Employee' : 'Add Employee'} size="lg">
  <div className="p-5 space-y-4">
  <div className="grid grid-cols-2 gap-4">
  <Input
  label="Full Name *"
  placeholder="e.g. Maria Santos"
  value={form.fullName}
  onChange={(e) => upd('fullName', e.target.value)}
  className="col-span-2"
  />
  <Input
  label="Employee Code *"
  placeholder="e.g. EMP-2026-001"
  value={form.employeeCode}
  onChange={(e) => upd('employeeCode', e.target.value)}
  disabled={isEdit}
  />
  {!isEdit && (
  <Input
  label="Clock-In PIN *"
  type="password"
  placeholder="4-digit PIN"
  maxLength={6}
  value={form.clockInPin}
  onChange={(e) => upd('clockInPin', e.target.value)}
  />
  )}
  <Input
  label="Position"
  placeholder="e.g. Barista"
  value={form.position}
  onChange={(e) => upd('position', e.target.value)}
  />
  <Input
  label="Department"
  placeholder="e.g. Operations"
  value={form.department}
  onChange={(e) => upd('department', e.target.value)}
  />
  <Input
  label="Hire Date *"
  type="date"
  value={form.hireDate}
  onChange={(e) => upd('hireDate', e.target.value)}
  />
  <Select
  label="Branch"
  value={form.branchId ?? ''}
  onChange={(e) => upd('branchId', e.target.value)}
  >
  <option value=""> No branch </option>
  {(Array.isArray(branches) ? branches : (branches?.items ?? [])).map((b) => (
  <option key={b.branchId ?? b.id} value={b.branchId ?? b.id}>{b.name}</option>
  ))}
  </Select>
  <Input
  label="Emergency Contact"
  placeholder="Contact name"
  value={form.emergencyContactName}
  onChange={(e) => upd('emergencyContactName', e.target.value)}
  />
  <Input
  label="Emergency Phone"
  placeholder="09XXXXXXXXX"
  value={form.emergencyContactPhone}
  onChange={(e) => upd('emergencyContactPhone', e.target.value)}
  />
  </div>
  <div className="flex gap-3 pt-2">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button
  variant="brand" size="md" onClick={handleSubmit}
  disabled={!canSave} className="flex-1"
  >
  {isEdit ? 'Save Changes' : 'Add Employee'}
  </Button>
  </div>
  </div>
  </Modal>
  );
};

// --- Deactivate Confirm Modal ----------------------------------------------
const DeactivateModal = ({ employee, onConfirm, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
  <div className="w-full max-w-sm rounded-2xl p-6 shadow-2xl" style={{ background: 'var(--surface-raised)' }}>
  <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--color-error-subtle)' }}>
  <UserX className="w-6 h-6" style={{ color: 'var(--color-error)' }} />
  </div>
  <h3 className="text-lg font-bold text-center mb-2" style={{ color: 'var(--text-primary)' }}>Deactivate Employee?</h3>
  <p className="text-sm text-center mb-6" style={{ color: 'var(--text-secondary)' }}>
  <strong>{employee.fullName}</strong> will no longer be able to clock in, and their payroll will be excluded from future runs.
  </p>
  <div className="flex gap-3">
  <button onClick={onClose} className="flex-1 py-2.5 rounded-xl font-medium text-sm border transition-all hover:opacity-80"
  style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)', background: 'var(--surface-base)' }}>
  Cancel
  </button>
  <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl font-medium text-sm transition-all hover:opacity-90"
  style={{ background: 'var(--color-error)', color: '#fff' }}>
  Deactivate
  </button>
  </div>
  </div>
  </div>
);

// --- Main Page -------------------------------------------------------------
export const EmployeesPage = () => {
  const [page, setPage] = useState(1);
  const pageSize = 25;
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'create' | { employee }
  const [deactivating, setDeactivating] = useState(null);

  const { data, isLoading, isError, refetch } = useEmployees({ page, pageSize });
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const deactivateEmployee = useDeactivateEmployee();
  const { data: branchesData } = useBranches();

  const employees = useMemo(() => {
  const raw = Array.isArray(data) ? data : (data?.items ?? []);
  if (!search) return raw;
  const q = search.toLowerCase();
  return raw.filter(e =>
  e.fullName?.toLowerCase().includes(q) ||
  e.employeeCode?.toLowerCase().includes(q) ||
  e.position?.toLowerCase().includes(q) ||
  e.department?.toLowerCase().includes(q)
  );
  }, [data, search]);

  const total = data?.totalCount ?? (Array.isArray(data) ? data.length : (data?.items?.length ?? 0));
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const handleCreate = (body) => {
  createEmployee.mutate(body, { onSuccess: () => setModal(null) });
  };

  const handleEdit = (body) => {
  if (!modal?.employee) return;
  updateEmployee.mutate(
  { id: modal.employee.employeeId, ...body },
  { onSuccess: () => setModal(null) }
  );
  };

  const handleDeactivate = () => {
  if (!deactivating) return;
  deactivateEmployee.mutate(deactivating.employeeId, { onSuccess: () => setDeactivating(null) });
  };

  const openEdit = (emp) => setModal({
  employee: {
  employeeId: emp.employeeId,
  fullName: emp.fullName ?? '',
  employeeCode: emp.employeeCode ?? '',
  position: emp.position ?? '',
  department: emp.department ?? '',
  branchId: emp.branchId ?? '',
  hireDate: emp.hireDate ?? '',
  emergencyContactName: emp.emergencyContactName ?? '',
  emergencyContactPhone: emp.emergencyContactPhone ?? '',
  }
  });

  const payrollLabel = (emp) => {
  const ps = emp.payrollSettings;
  if (!ps) return '';
  if (ps.payrollMode === 'Monthly') return `Php ${Number(ps.monthlySalary ?? 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}/mo`;
  if (ps.payrollMode === 'Daily') return `Php ${Number(ps.dailyRate ?? 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}/day`;
  if (ps.payrollMode === 'Hourly') return `Php ${Number(ps.hourlyRate ?? 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}/hr`;
  return ps.payrollMode ?? '';
  };

  return (
  <div className="space-y-6">
  {/* Header */}
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
  <div className="flex items-center gap-3">
  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--color-primary-subtle, rgb(245 158 11 / 0.1))' }}>
  <Users className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
  </div>
  <div>
  <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Employees</h1>
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Manage staff records and clock-in access</p>
  </div>
  </div>
  <Button variant="brand" size="md" leftIcon={<Plus size={14} />} onClick={() => setModal('create')}>
  Add Employee
  </Button>
  </div>

  {/* Search */}
  <div className="relative max-w-sm">
  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
  <input
  type="text"
  placeholder="Search by name, code, position..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="w-full pl-9 pr-4 py-2 rounded-lg text-sm border outline-none focus:ring-2 focus:ring-amber-500/50"
  style={{ background: 'var(--surface-raised)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
  />
  </div>

  {/* Table */}
  <div className="rounded-2xl border overflow-hidden" style={{ background: 'var(--surface-raised)', borderColor: 'var(--border-default)' }}>
  {isLoading ? (
  <div className="py-20 flex flex-col items-center gap-3">
  <Loader2 className="w-8 h-8 animate-spin opacity-40" style={{ color: 'var(--text-muted)' }} />
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading employees...</p>
  </div>
  ) : isError ? (
  <div className="py-20 text-center">
  <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400 opacity-60" />
  <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Failed to load employees</p>
  <button onClick={() => refetch()} className="mt-3 text-sm font-medium text-amber-600 hover:underline flex items-center gap-1.5 mx-auto">
  <RefreshCw size={12} /> Retry
  </button>
  </div>
  ) : employees.length === 0 ? (
  <div className="py-20 text-center">
  <Users className="w-12 h-12 mx-auto mb-3 opacity-20" style={{ color: 'var(--text-muted)' }} />
  <p className="font-medium" style={{ color: 'var(--text-primary)' }}>No employees found</p>
  <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Add your first employee to get started.</p>
  </div>
  ) : (
  <div className="overflow-x-auto">
  <table className="w-full text-sm">
  <thead>
  <tr className="border-b" style={{ borderColor: 'var(--border-default)', background: 'var(--surface-base)' }}>
  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--text-muted)' }}>Employee</th>
  <th className="px-4 py-3 text-left font-semibold hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>Code</th>
  <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>Department</th>
  <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>Payroll Rate</th>
  <th className="px-4 py-3 text-left font-semibold" style={{ color: 'var(--text-muted)' }}>Status</th>
  <th className="px-4 py-3 text-right font-semibold" style={{ color: 'var(--text-muted)' }}>Actions</th>
  </tr>
  </thead>
  <tbody className="divide-y" style={{ divideColor: 'var(--border-default)' }}>
  {employees.map((emp) => (
  <tr key={emp.employeeId} className="hover:opacity-90 transition-opacity" style={{ borderColor: 'var(--border-default)' }}>
  <td className="px-4 py-3.5">
  <div className="flex items-center gap-3">
  <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0"
  style={{ background: 'var(--color-primary-subtle, rgb(245 158 11 / 0.15))', color: 'var(--color-primary)' }}>
  {(emp.fullName || '?')[0].toUpperCase()}
  </div>
  <div>
  <div className="font-medium" style={{ color: 'var(--text-primary)' }}>{emp.fullName}</div>
  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{emp.position ?? ''}</div>
  </div>
  </div>
  </td>
  <td className="px-4 py-3.5 hidden md:table-cell">
  <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ background: 'var(--surface-base)', color: 'var(--text-secondary)' }}>
  {emp.employeeCode}
  </span>
  </td>
  <td className="px-4 py-3.5 hidden lg:table-cell" style={{ color: 'var(--text-secondary)' }}>
  {emp.department ?? ''}
  </td>
  <td className="px-4 py-3.5 hidden lg:table-cell" style={{ color: 'var(--text-secondary)' }}>
  {payrollLabel(emp)}
  </td>
  <td className="px-4 py-3.5">
  <Badge variant={emp.isActive ? 'success' : 'default'} size="sm">
  {emp.isActive ? 'Active' : 'Inactive'}
  </Badge>
  </td>
  <td className="px-4 py-3.5 text-right">
  <div className="flex items-center justify-end gap-2">
  <button
  onClick={() => openEdit(emp)}
  className="p-1.5 rounded-lg hover:opacity-80 transition-opacity border"
  style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
  title="Edit"
  >
  <Edit2 size={14} />
  </button>
  {emp.isActive && (
  <button
  onClick={() => setDeactivating(emp)}
  className="p-1.5 rounded-lg hover:opacity-80 transition-opacity border"
  style={{ borderColor: 'var(--color-error)', color: 'var(--color-error)' }}
  title="Deactivate"
  >
  <UserX size={14} />
  </button>
  )}
  </div>
  </td>
  </tr>
  ))}
  </tbody>
  </table>
  </div>
  )}

  {/* Footer / pagination */}
  {!isLoading && total > pageSize && (
  <div className="border-t px-4 py-3" style={{ borderColor: 'var(--border-default)' }}>
  <Pagination
  page={page}
  setPage={setPage}
  pageSize={pageSize}
  setPageSize={() => {}}
  total={total}
  totalPages={totalPages}
  />
  </div>
  )}
  </div>

  {/* Modals */}
  {modal === 'create' && (
  <EmployeeModal branches={branchesData} onSave={handleCreate} onClose={() => setModal(null)} />
  )}
  {modal?.employee && (
  <EmployeeModal employee={modal.employee} branches={branchesData} onSave={handleEdit} onClose={() => setModal(null)} />
  )}
  {deactivating && (
  <DeactivateModal employee={deactivating} onConfirm={handleDeactivate} onClose={() => setDeactivating(null)} />
  )}
  </div>
  );
};
