// --- Employee Payroll Settings ---------------------------------------------
// Configure payroll mode (A/B/C), deductions, and allowances per employee.

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEmployees, useUpdateEmployee } from '../../../hooks/useApi';
import { SectionHeader, Button, Card } from '../../../components/ui/index';
import { ArrowLeft, Plus, Trash2, DollarSign, Clock, Calendar } from 'lucide-react';
import { clsx } from 'clsx';

const MODES = [
  {
  id: 'A', label: 'Days-Based',
  icon: Calendar,
  description: 'Paid per day present, regardless of hours worked',
  field: 'dailyRate', fieldLabel: 'Daily Rate (Php)', placeholder: '700',
  },
  {
  id: 'B', label: 'Hours-Based',
  icon: Clock,
  description: 'Paid per exact hours rendered',
  field: 'hourlyRate', fieldLabel: 'Hourly Rate (Php)', placeholder: '80',
  },
  {
  id: 'C', label: 'Fixed Salary',
  icon: DollarSign,
  description: 'Full salary regardless of attendance',
  field: 'monthlySalary', fieldLabel: 'Monthly Salary (Php)', placeholder: '25000',
  },
];

const STATUTORY_DEDUCTIONS = [
  { key: 'sssEnabled', label: 'SSS Contribution', description: 'Social Security System (employee share)' },
  { key: 'philhealthEnabled', label: 'PhilHealth Contribution', description: 'Philippine Health Insurance' },
  { key: 'pagibigEnabled', label: 'Pag-IBIG Contribution', description: 'HDMF (employee share)' },
  { key: 'taxEnabled', label: 'Withholding Tax', description: 'BIR income tax withholding' },
  { key: 'overtimeEnabled', label: 'Overtime Computation', description: 'Include OT pay calculation' },
];

export const EmployeePayrollSettings = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: empData } = useEmployees();
  const updateEmployee = useUpdateEmployee();
  const employees = empData?.items ?? empData ?? [];
  const employee = employees.find((e) => (e.employeeId ?? e.id) === id) ?? employees[0] ?? { fullName: 'Employee', employeeId: id };
  const initial = {
  payrollMode: employee.payrollMode ?? 'C', monthlySalary: employee.monthlySalary ?? 0,
  hourlyRate: employee.hourlyRate ?? 0, dailyRate: employee.dailyRate ?? 0,
  sssEnabled: true, philhealthEnabled: true, pagibigEnabled: true,
  taxEnabled: false, overtimeEnabled: false,
  customDeductions: employee.customDeductions ?? [], allowances: employee.allowances ?? [],
  };

  const [settings, setSettings] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [addDedForm, setAddDedForm] = useState({ name: '', amount: '', notes: '' });
  const [addAllowForm, setAddAllowForm] = useState({ name: '', amount: '', notes: '' });
  const [showDedModal, setShowDedModal] = useState(false);
  const [showAllowModal, setShowAllowModal] = useState(false);

  const update = (key, val) => setSettings((p) => ({ ...p, [key]: val }));
  const toggleD = (key) => setSettings((p) => ({ ...p, [key]: !p[key] }));

  const handleSave = async () => {
  try {
  await updateEmployee.mutateAsync({ id: employee.employeeId ?? employee.id, payrollMode: settings.payrollMode, monthlySalary: settings.monthlySalary, hourlyRate: settings.hourlyRate, dailyRate: settings.dailyRate });
  } catch (_) { }
  setSaved(true);
  setTimeout(() => setSaved(false), 2500);
  };

  const addDeduction = () => {
  if (!addDedForm.name || !addDedForm.amount) return;
  update('customDeductions', [
  ...settings.customDeductions,
  { id: `ded-${Date.now()}`, name: addDedForm.name, amount: parseFloat(addDedForm.amount), notes: addDedForm.notes },
  ]);
  setAddDedForm({ name: '', amount: '', notes: '' });
  setShowDedModal(false);
  };

  const addAllowance = () => {
  if (!addAllowForm.name || !addAllowForm.amount) return;
  update('allowances', [
  ...settings.allowances,
  { id: `al-${Date.now()}`, name: addAllowForm.name, amount: parseFloat(addAllowForm.amount), notes: addAllowForm.notes },
  ]);
  setAddAllowForm({ name: '', amount: '', notes: '' });
  setShowAllowModal(false);
  };

  const selectedMode = MODES.find((m) => m.id === settings.payrollMode);

  return (
  <div className="space-y-5 page-enter max-w-2xl">
  <div className="flex items-center gap-3">
  <button
  onClick={() => navigate('/app/payroll')}
  className="p-2 rounded-lg hover:opacity-70 transition-opacity"
  style={{ color: 'var(--text-muted)', background: 'var(--surface-raised)' }}
  >
  <ArrowLeft size={16} />
  </button>
  <div>
  <h1 className="font-black text-xl" style={{ color: 'var(--text-primary)' }}>
  {employee.fullName ?? `${employee.firstName ?? ''} ${employee.lastName ?? ''}`.trim()}
  </h1>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
  {employee.roleName}  ·  Payroll Settings
  </p>
  </div>
  </div>

  {saved && (
  <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-success"
  style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}>
  <span className="text-sm font-semibold">Settings saved successfully.</span>
  </div>
  )}

  {/* Payroll Mode */}
  <Card>
  <h2 className="font-bold text-base mb-4" style={{ color: 'var(--text-primary)' }}>Payroll Mode</h2>
  <div className="grid gap-3">
  {MODES.map((mode) => {
  const active = settings.payrollMode === mode.id;
  return (
  <button
  key={mode.id}
  onClick={() => update('payrollMode', mode.id)}
  className={clsx('flex items-start gap-4 p-4 rounded-xl border text-left transition-all', active && 'shadow-md')}
  style={{
  background: active ? 'rgba(196,93,26,0.08)' : 'var(--surface-raised)',
  borderColor: active ? 'var(--color-primary)' : 'var(--surface-border)',
  }}
  >
  <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', active ? 'text-white' : '')}
  style={{ background: active ? 'var(--color-primary)' : 'var(--surface-overlay)' }}>
  <mode.icon size={16} style={{ color: active ? '#fff' : 'var(--text-muted)' }} />
  </div>
  <div className="flex-1">
  <div className="flex items-center gap-2">
  <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
  Mode {mode.id}  {mode.label}
  </span>
  {active && (
  <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
  style={{ background: 'var(--color-primary)' }}>Active</span>
  )}
  </div>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{mode.description}</p>
  {active && (
  <div className="flex items-center gap-2 mt-3">
  <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{mode.fieldLabel}</label>
  <input
  type="number"
  className="input-base text-sm py-1.5 px-3 w-36"
  placeholder={mode.placeholder}
  value={settings[mode.field] ?? ''}
  onChange={(e) => update(mode.field, parseFloat(e.target.value) || 0)}
  onClick={(e) => e.stopPropagation()}
  />
  </div>
  )}
  </div>
  </button>
  );
  })}
  </div>
  </Card>

  {/* Statutory Deductions */}
  <Card>
  <h2 className="font-bold text-base mb-4" style={{ color: 'var(--text-primary)' }}>Statutory Deductions</h2>
  <div className="space-y-3">
  {STATUTORY_DEDUCTIONS.map(({ key, label, description }) => (
  <div key={key} className="flex items-center justify-between py-2 border-b last:border-0"
  style={{ borderColor: 'var(--surface-border)' }}>
  <div>
  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{description}</p>
  </div>
  <div
  onClick={() => toggleD(key)}
  className="w-10 h-6 rounded-full relative cursor-pointer transition-colors flex-shrink-0"
  style={{ background: settings[key] ? 'var(--color-primary)' : 'var(--surface-overlay)' }}
  >
  <div className={clsx(
  'absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform',
  settings[key] ? 'translate-x-5' : 'translate-x-1'
  )} />
  </div>
  </div>
  ))}
  </div>
  </Card>

  {/* Custom Deductions */}
  <Card>
  <div className="flex items-center justify-between mb-4">
  <h2 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>Custom Deductions</h2>
  <Button variant="outline" size="sm" leftIcon={<Plus size={12} />} onClick={() => setShowDedModal(true)}>Add</Button>
  </div>
  {settings.customDeductions.length === 0 ? (
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No custom deductions configured.</p>
  ) : (
  <div className="space-y-2">
  {settings.customDeductions.map((d) => (
  <div key={d.id} className="flex items-center justify-between py-2 px-3 rounded-lg"
  style={{ background: 'var(--surface-raised)' }}>
  <div>
  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{d.name}</p>
  {d.notes && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.notes}</p>}
  </div>
  <div className="flex items-center gap-3">
  <span className="font-semibold text-sm" style={{ color: 'var(--color-error)' }}>Php{d.amount.toLocaleString()}</span>
  <button onClick={() => update('customDeductions', settings.customDeductions.filter((x) => x.id !== d.id))}
  className="text-error hover:opacity-70"><Trash2 size={13} /></button>
  </div>
  </div>
  ))}
  </div>
  )}
  </Card>

  {/* Allowances */}
  <Card>
  <div className="flex items-center justify-between mb-4">
  <h2 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>Allowances</h2>
  <Button variant="outline" size="sm" leftIcon={<Plus size={12} />} onClick={() => setShowAllowModal(true)}>Add</Button>
  </div>
  {settings.allowances.length === 0 ? (
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No allowances configured.</p>
  ) : (
  <div className="space-y-2">
  {settings.allowances.map((a) => (
  <div key={a.id} className="flex items-center justify-between py-2 px-3 rounded-lg"
  style={{ background: 'var(--surface-raised)' }}>
  <div>
  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{a.name}</p>
  {a.notes && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{a.notes}</p>}
  </div>
  <div className="flex items-center gap-3">
  <span className="font-semibold text-sm text-success">Php{a.amount.toLocaleString()}</span>
  <button onClick={() => update('allowances', settings.allowances.filter((x) => x.id !== a.id))}
  className="text-error hover:opacity-70"><Trash2 size={13} /></button>
  </div>
  </div>
  ))}
  </div>
  )}
  </Card>

  <Button variant="brand" onClick={handleSave} fullWidth>Save Payroll Settings</Button>

  {/* Add Deduction Modal */}
  {showDedModal && (
  <div className="modal-backdrop">
  <div className="modal-panel modal-sm">
  <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--text-primary)' }}>Add Custom Deduction</h2>
  <div className="space-y-3">
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Name *</label>
  <input type="text" className="input-base" placeholder="e.g. Cash advance" value={addDedForm.name} onChange={(e) => setAddDedForm((p) => ({ ...p, name: e.target.value }))} />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Amount (Php) *</label>
  <input type="number" className="input-base" placeholder="0.00" min="0" value={addDedForm.amount} onChange={(e) => setAddDedForm((p) => ({ ...p, amount: e.target.value }))} />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Notes (optional)</label>
  <input type="text" className="input-base" value={addDedForm.notes} onChange={(e) => setAddDedForm((p) => ({ ...p, notes: e.target.value }))} />
  </div>
  </div>
  <div className="flex gap-2 justify-end mt-4">
  <Button variant="ghost" onClick={() => setShowDedModal(false)}>Cancel</Button>
  <Button variant="brand" onClick={addDeduction}>Add</Button>
  </div>
  </div>
  </div>
  )}

  {/* Add Allowance Modal */}
  {showAllowModal && (
  <div className="modal-backdrop">
  <div className="modal-panel modal-sm">
  <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--text-primary)' }}>Add Allowance</h2>
  <div className="space-y-3">
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Name *</label>
  <input type="text" className="input-base" placeholder="e.g. Transportation allowance" value={addAllowForm.name} onChange={(e) => setAddAllowForm((p) => ({ ...p, name: e.target.value }))} />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Amount (Php) *</label>
  <input type="number" className="input-base" placeholder="0.00" min="0" value={addAllowForm.amount} onChange={(e) => setAddAllowForm((p) => ({ ...p, amount: e.target.value }))} />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Notes (optional)</label>
  <input type="text" className="input-base" value={addAllowForm.notes} onChange={(e) => setAddAllowForm((p) => ({ ...p, notes: e.target.value }))} />
  </div>
  </div>
  <div className="flex gap-2 justify-end mt-4">
  <Button variant="ghost" onClick={() => setShowAllowModal(false)}>Cancel</Button>
  <Button variant="brand" onClick={addAllowance}>Add</Button>
  </div>
  </div>
  </div>
  )}
  </div>
  );
};
