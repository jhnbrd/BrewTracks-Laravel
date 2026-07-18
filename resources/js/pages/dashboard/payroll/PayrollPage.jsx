// --- Payroll Page ---------------------------------------------------------

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { PayslipPDF } from '../../../utils/pdfTemplates';
import { usePayrollRuns, useEmployees, useComputePayroll, useApprovePayroll, useReleasePayroll } from '../../../hooks/useApi';
import { Badge, Button, SectionHeader, Card, StatCard, TabBar, Modal } from '../../../components/ui/index';
import { StatusText } from '../../../components/ui/StatusText';
import { useAlertStore } from '../../../store/useAlertStore';
import { downloadCsv } from '../../../utils/exportCsv';
import { DollarSign, Clock, Download, FileText, Users, Settings, Play, CheckCircle, ChevronRight, Printer, X } from 'lucide-react';

const PAY_MODE_LABELS = { A: 'Mode A (Daily)', B: 'Mode B (Hourly)', C: 'Mode C (Fixed)' };

/** Estimate monthly gross from payroll settings (no live shift data available on employee list). */
const calcPay = (emp) => {
  if (!emp.hasPayrollSettings) return 0;
  if (emp.payType === 'hourly') return (emp.hourlyRate ?? 0) * (emp.standardHoursPerDay ?? 8) * (emp.standardDaysPerMonth ?? 26);
  if (emp.payType === 'daily') return (emp.dailyRate ?? 0) * (emp.standardDaysPerMonth ?? 26);
  return emp.monthlySalary ?? emp.monthlyRate ?? 0;
};

const computeDeductions = (gross) => {
  const sss = Math.round(gross * 0.045);
  const philHealth = Math.round(gross * 0.03);
  const pagibig = Math.round(gross * 0.02);
  const total = sss + philHealth + pagibig;
  return { sss, philHealth, pagibig, withholdingTax: 0, total, net: gross - total };
};

const RUN_STATUS_FLOW = { draft: 'for_review', for_review: 'approved', approved: 'paid' };
const RUN_ACTIONS = {
  draft: { label: 'Compute', variant: 'brand', icon: Play, confirm: false },
  for_review: { label: 'Approve', variant: 'brand', icon: CheckCircle, confirm: true },
  approved: { label: 'Release Pay', variant: 'success', icon: DollarSign, confirm: true },
  paid: { label: 'Download', variant: 'ghost', icon: Download, confirm: false },
  cancelled: null,
};

// --- Payslip Modal --------------------------------------------------------
const PayslipModal = ({ employee, period, onClose }) => {
  const gross = calcPay(employee);
  const ded = computeDeductions(gross);
  return (
  <Modal isOpen onClose={onClose} title="Payslip Preview" size="sm">
  <div className="p-5 space-y-4 text-sm">
  <div className="text-center pb-3 border-b" style={{ borderColor: 'var(--surface-border)' }}>
  <p className="font-black text-lg" style={{ color: 'var(--text-primary)' }}>{employee.fullName ?? `${employee.firstName ?? ''} ${employee.lastName ?? ''}`.trim()}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{employee.roleName}  ·  {period}</p>
  </div>
  <div className="space-y-2">
  <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>Earnings</p>
  <div className="flex justify-between">
  <span style={{ color: 'var(--text-secondary)' }}>
  {employee.payType === 'hourly' ? `${employee.hoursThisPeriod ?? 0} hrs × Php ${employee.hourlyRate}/hr` : 'Monthly Salary'}
  </span>
  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Php{gross.toLocaleString()}</span>
  </div>
  </div>
  <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--surface-border)' }}>
  <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>Deductions</p>
  {[
  { label: 'SSS', value: ded.sss },
  { label: 'PhilHealth', value: ded.philHealth },
  { label: 'Pag-IBIG', value: ded.pagibig },
  { label: 'Withholding Tax', value: ded.withholdingTax },
  ].map(({ label, value }) => (
  <div key={label} className="flex justify-between">
  <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
  <span style={{ color: 'var(--text-muted)' }}>-Php{value.toLocaleString()}</span>
  </div>
  ))}
  <div className="flex justify-between font-bold pt-2 border-t" style={{ borderColor: 'var(--surface-border)' }}>
  <span style={{ color: 'var(--text-primary)' }}>Total Deductions</span>
  <span style={{ color: '#f87171' }}>-Php{ded.total.toLocaleString()}</span>
  </div>
  </div>
  <div className="flex justify-between items-center p-3 rounded-xl font-black text-base" style={{ background: 'var(--surface-raised)' }}>
  <span style={{ color: 'var(--text-primary)' }}>NET PAY</span>
  <span style={{ color: 'var(--color-primary)' }}>Php{ded.net.toLocaleString()}</span>
  </div>
  <div className="flex gap-3 pt-2">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Close</Button>
  <PDFDownloadLink
  document={<PayslipPDF employee={employee} period={period} gross={gross} deductions={ded} />}
  fileName={`payslip-${(employee.fullName ?? `${employee.firstName ?? ''}-${employee.lastName ?? ''}`).replace(/\s+/g, '-').toLowerCase()}-${period.replace(/\s+/g, '-')}.pdf`}
  >
  {({ loading }) => (
  <Button variant="brand" size="md" leftIcon={<Printer size={13} />} className="flex-1" disabled={loading}>
  {loading ? 'Building...' : 'Download PDF'}
  </Button>
  )}
  </PDFDownloadLink>
  </div>
  </div>
  </Modal>
  );
};

// --- Process Payroll Modal ------------------------------------------------
const ProcessPayrollModal = ({ employees, onSave, onClose }) => {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const payable = employees.filter((e) => e.payType !== 'owner' && e.status !== 'inactive');
  const total = payable.reduce((s, e) => s + calcPay(e), 0);

  return (
  <Modal isOpen onClose={onClose} title="Process New Payroll Run" size="md">
  <div className="p-5 space-y-4">
  <div className="grid grid-cols-2 gap-4">
  <div>
  <label className="text-sm font-semibold block mb-1.5" style={{ color: 'var(--text-secondary)' }}>Pay Period Start *</label>
  <input type="date" className="input-base" value={start} onChange={(e) => setStart(e.target.value)} />
  </div>
  <div>
  <label className="text-sm font-semibold block mb-1.5" style={{ color: 'var(--text-secondary)' }}>Pay Period End *</label>
  <input type="date" className="input-base" value={end} onChange={(e) => setEnd(e.target.value)} />
  </div>
  </div>
  <div className="p-3 rounded-xl" style={{ background: 'var(--surface-raised)' }}>
  <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>PAYROLL SUMMARY</p>
  <div className="space-y-1.5 text-sm">
  <div className="flex justify-between"><span style={{ color: 'var(--text-secondary)' }}>Payable employees</span><span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{payable.length}</span></div>
  <div className="flex justify-between"><span style={{ color: 'var(--text-secondary)' }}>Estimated gross</span><span className="font-bold" style={{ color: 'var(--color-primary)' }}>Php{total.toLocaleString()}</span></div>
  </div>
  </div>
  <div className="flex gap-3 pt-2">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button variant="brand" size="md" onClick={() => start && end && onSave(start, end)} className="flex-1" disabled={!start || !end}>
  Create Payroll Run
  </Button>
  </div>
  </div>
  </Modal>
  );
};

export const PayrollPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { success, info } = useAlertStore();
  const [tab, setTab] = useState(() => location.pathname.endsWith('/runs') ? 'runs' : 'employees');
  const [payslipEmp, setPayslipEmp] = useState(null);
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const { data: runsData } = usePayrollRuns();
  const { data: employeesData } = useEmployees();
  const computePayroll = useComputePayroll();
  const approvePayroll = useApprovePayroll();
  const releasePayroll = useReleasePayroll();

  const rawRuns = runsData?.items ?? runsData ?? [];
  // Normalize API shape
  const runs = rawRuns.map(r => ({
  id: r.payrollRunId ?? r.PayrollRunId, payrollRunId: r.payrollRunId ?? r.PayrollRunId,
  period: r.payPeriod ?? r.PayPeriod ?? `${r.PeriodStart ?? r.payPeriodStart ?? ''} - ${r.PeriodEnd ?? r.payPeriodEnd ?? ''}`,
  startDate: r.PeriodStart ?? r.payPeriodStart ?? '', endDate: r.PeriodEnd ?? r.payPeriodEnd ?? '',
  status: r.status ?? r.Status ?? 'draft',
  employeeCount: r.employeeCount ?? r.EmployeeCount ?? 0,
  totalGross: r.TotalGross ?? r.totalGrossPay ?? 0,
  totalDeductions: r.totalDeductions ?? r.TotalDeductions ?? 0,
  totalNetPay: r.TotalNet ?? r.totalNetPay ?? 0,
  }));
  const mapPayrollEmployee = (e) => {
  const ps = e.payrollSettings ?? e.PayrollSettings;
  const mode = (ps?.payrollMode ?? ps?.PayrollMode ?? '').toLowerCase();
  const payType = mode.includes('hour') ? 'hourly' : mode.includes('day') ? 'daily' : 'monthly';
  return {
  ...e,
  employeeId: e.employeeId ?? e.EmployeeId,
  fullName: e.fullName ?? e.FullName,
  payType,
  hourlyRate: ps?.hourlyRate ?? ps?.HourlyRate,
  monthlySalary: ps?.monthlySalary ?? ps?.MonthlySalary,
  dailyRate: ps?.dailyRate ?? ps?.DailyRate,
  standardHoursPerDay: ps?.standardHoursPerDay ?? ps?.StandardHoursPerDay ?? 8,
  standardDaysPerMonth: ps?.standardDaysPerMonth ?? ps?.StandardDaysPerMonth ?? 26,
  hasPayrollSettings: !!ps,
  };
  };
  const allEmployees = (employeesData?.items ?? employeesData ?? []).map(mapPayrollEmployee);
  const payableEmployees = allEmployees.filter(e => e.isActive !== false && e.status !== 'inactive' && e.status !== 'terminated');
  const period = runs[0]?.period ?? 'No active period';
  const totalPay = payableEmployees.reduce((s, e) => s + calcPay(e), 0);

  const exportPayroll = () => {
  downloadCsv(
  `payroll-${new Date().toISOString().slice(0, 10)}.csv`,
  ['Employee', 'Role', 'Pay Type', 'Gross Pay'],
  payableEmployees.map((e) => [
  e.fullName,
  e.roleName ?? e.role ?? '',
  e.payType,
  calcPay(e),
  ]),
  );
  success('Export', 'Payroll CSV downloaded.');
  };

  const advanceRun = async (run) => {
  try {
  if (run.status === 'draft') {
  await computePayroll.mutateAsync({ payrollRunId: run.payrollRunId });
  } else if (run.status === 'for_review' || run.status === 'pending_approval') {
  setConfirmAction({ run, action: 'approve', nextStatus: 'approved' });
  } else if (run.status === 'approved') {
  setConfirmAction({ run, action: 'release', nextStatus: 'paid' });
  }
  } catch { }
  };

  const applyAdvance = async () => {
  const { run, action } = confirmAction;
  try {
  if (action === 'approve') await approvePayroll.mutateAsync(run.payrollRunId ?? run.id);
  else if (action === 'release') await releasePayroll.mutateAsync(run.payrollRunId ?? run.id);
  success(action === 'approve' ? 'Payroll Approved' : 'Payroll Released', `Period: ${run.period}`);
  setConfirmAction(null);
  } catch { }
  };

  const handleCreateRun = async (start, end) => {
  await computePayroll.mutateAsync({ periodStart: start, periodEnd: end });
  setShowProcessModal(false);
  info('Payroll Run Created', `Period: ${start} - ${end}`);
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Payroll & Compensation"
  subtitle={`Pay period: ${period}`}
  actions={
  <div className="flex gap-2">
  <Button variant="outline" size="sm" leftIcon={<Download size={14} />} onClick={exportPayroll}>Export CSV</Button>
  <Button variant="brand" size="sm" leftIcon={<DollarSign size={14} />} onClick={() => setShowProcessModal(true)}>Process Payroll</Button>
  </div>
  }
  />

  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
  <StatCard label="Total Payroll" value={`Php ${totalPay.toLocaleString()}`} icon={<DollarSign size={20} />} color="primary" />
  <StatCard label="Employees" value={payableEmployees.length} icon={<Users size={20} />} color="info" />
  <StatCard label="Hourly Workers" value={payableEmployees.filter(e => e.payType === 'hourly').length} icon={<Clock size={20} />} color="warning" />
  <StatCard label="Monthly Salaried" value={payableEmployees.filter(e => e.payType === 'monthly').length} icon={<FileText size={20} />} color="success" />
  </div>

  <TabBar
  active={tab}
  onChange={setTab}
  tabs={[
  { id: 'employees', label: 'Employee Payroll', icon: Users, badge: payableEmployees.length },
  { id: 'runs', label: 'Payroll Runs', icon: DollarSign, badge: runs.length },
  ]}
  />

  {/* Employees tab */}
  {tab === 'employees' && (
  <div className="table-container">
  <table>
  <thead>
  <tr>
  <th>Employee</th>
  <th>Role</th>
  <th className="hidden md:table-cell">Pay Type</th>
  <th className="hidden md:table-cell text-right">Rate</th>
  <th className="hidden lg:table-cell text-right">Hours</th>
  <th className="text-right">Gross Pay</th>
  <th className="text-center">Settings</th>
  <th className="text-center">Payslip</th>
  </tr>
  </thead>
  <tbody>
  {payableEmployees.map((emp) => {
  const gross = calcPay(emp);
  const rateLabel = !emp.hasPayrollSettings
  ? 'Not configured'
  : emp.payType === 'hourly'
  ? `Php ${Number(emp.hourlyRate ?? 0).toLocaleString()}/hr`
  : emp.payType === 'daily'
  ? `Php ${Number(emp.dailyRate ?? 0).toLocaleString()}/day`
  : `Php ${Number(emp.monthlySalary ?? 0).toLocaleString()}/mo`;
  return (
  <tr key={emp.employeeId ?? emp.id}>
  <td>
  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{emp.fullName ?? `${emp.firstName ?? ''} ${emp.lastName ?? ''}`}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{emp.email}</p>
  </td>
  <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>{emp.roleName ?? emp.role}</td>
  <td className="hidden md:table-cell">
  <StatusText status={emp.payType} />
  </td>
  <td className="text-sm text-right hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>
  {rateLabel}
  </td>
  <td className="text-sm text-right hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>
  {emp.hoursThisPeriod ?? ''}
  </td>
  <td className="text-right font-bold" style={{ color: 'var(--text-primary)' }}>
  {gross != null ? `Php ${gross.toLocaleString()}` : ''}
  </td>
  <td className="text-center">
  <Button
  variant="ghost" size="xs"
  leftIcon={<Settings size={12} />}
  onClick={() => navigate(`/app/payroll/employees/${emp.employeeId ?? emp.id}/settings`)}
  >
  Config
  </Button>
  </td>
  <td className="text-center">
  <Button variant="ghost" size="xs" leftIcon={<FileText size={12} />} onClick={() => setPayslipEmp(emp)}>PDF</Button>
  </td>
  </tr>
  );
  })}
  </tbody>
  <tfoot>
  <tr>
  <td colSpan={5} className="font-bold text-sm" style={{ color: 'var(--text-muted)' }}>Total Payroll</td>
  <td className="text-right font-black text-base" style={{ color: 'var(--color-primary)' }}>Php{totalPay.toLocaleString()}</td>
  <td colSpan={2} />
  </tr>
  </tfoot>
  </table>
  </div>
  )}

  {/* Payroll Runs tab */}
  {tab === 'runs' && (
  <div className="space-y-3">
  {runs.map((run) => {
  const actionCfg = RUN_ACTIONS[run.status];
  return (
  <Card key={run.id} className="flex flex-col sm:flex-row sm:items-center gap-4">
  <div className="flex-1">
  <div className="flex items-center gap-3 mb-1">
  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{run.period}</p>
  <StatusText status={run.status} />
  </div>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
  {run.startDate} - {run.endDate}  ·  {run.employeeCount} employees
  </p>
  <div className="flex gap-4 mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
  <span>Gross: <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>Php{run.totalGross?.toLocaleString()}</span></span>
  <span>Deductions: <span className="font-semibold" style={{ color: '#f87171' }}>Php{run.totalDeductions?.toLocaleString()}</span></span>
  </div>
  </div>
  <div className="text-right shrink-0">
  <p className="font-black text-lg" style={{ color: 'var(--color-primary)' }}>Php{run.totalNetPay.toLocaleString()}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Net payout</p>
  </div>
  {actionCfg?.label && (
  <Button
  variant={actionCfg.variant}
  size="sm"
  leftIcon={actionCfg.icon ? <actionCfg.icon size={13} /> : undefined}
  onClick={() => run.status === 'paid'
    ? downloadCsv(
        `payroll-run-${run.payrollRunId ?? run.id}-${run.startDate}.csv`,
        ['Period', 'Total Employees', 'Total Gross', 'Total Deductions', 'Total Net'],
        [[run.period, run.employeeCount, run.totalGross, run.totalDeductions, run.totalNetPay]]
      )
    : advanceRun(run)
  }
  >
  {actionCfg.label}
  </Button>
  )}
  </Card>
  );
  })}
  {runs.length === 0 && (
  <p className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>No payroll runs yet. Click "Process Payroll" to create one.</p>
  )}
  </div>
  )}

  {/* Payslip modal */}
  {payslipEmp && (
  <PayslipModal employee={payslipEmp} period={period} onClose={() => setPayslipEmp(null)} />
  )}

  {/* Process payroll modal */}
  {showProcessModal && (
  <ProcessPayrollModal employees={payableEmployees} onSave={handleCreateRun} onClose={() => setShowProcessModal(false)} />
  )}

  {/* Confirm action modal */}
  {confirmAction && (
  <Modal isOpen onClose={() => setConfirmAction(null)} title="Confirm Action" size="sm">
  <div className="p-5 space-y-4">
  <p style={{ color: 'var(--text-secondary)' }}>
  {confirmAction.action === 'approve'
  ? `Approve payroll run for period ${confirmAction.run.period}? This cannot be undone.`
  : `Release payroll for ${confirmAction.run.employeeCount} employees? This will mark the run as paid.`}
  </p>
  <div className="flex gap-3">
  <Button variant="outline" size="md" onClick={() => setConfirmAction(null)} className="flex-1">Cancel</Button>
  <Button variant="brand" size="md" onClick={applyAdvance} className="flex-1">
  {confirmAction.action === 'approve' ? 'Approve' : 'Release Pay'}
  </Button>
  </div>
  </div>
  </Modal>
  )}
  </div>
  );
};
