// ─── Dashboard Home — Role-Specific Views ─────────────────────────────────
// Each role renders a completely unique dashboard per the v4 implementation plan.

import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  TrendingUp, ShoppingCart, Package, Users, AlertTriangle, ArrowRight,
  DollarSign, CreditCard, Clock, CheckCircle2, XCircle, Activity,
  BarChart3, Truck, FileText, UserCheck, UserX, CalendarClock,
  Wallet, Receipt, BookOpen, Shield, Zap, Building2,
  Server, Eye, EyeOff, AlertCircle, Target, Layers,
  RefreshCw, ChevronRight,
} from 'lucide-react';
import { StatCard, Card, Badge, Button, SectionHeader } from '../../components/ui/index';
import { StatusText } from '../../components/ui/StatusText';
import { DashboardDateRange } from '../../components/shared/DashboardDateRange';
import { useTenantStore } from '../../store/useTenantStore';
import { useAuthStore, SYSTEM_ROLES, ROLE_MODULE_ACCESS } from '../../store/useAuthStore';
import { useDashboardSummary, useDashboardRevenue, useDashboardTopProducts, useDashboardAlerts, useMyShift, usePaymentBreakdownReport, useManagerDashboard, useOrders, useIngredients, useBatches, useShifts, useLedgerEntries, useDiscounts } from '../../hooks/useApi';
import { formatMoney, formatMoneyCompact } from '../../utils/formatMoney';
import { toPaymentPieData } from '../../utils/paymentBreakdown';
import { clsx } from 'clsx';

const fmt = (n) => formatMoney(n);

// ─── Shared custom chart tooltip ─────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
  <div className="rounded-xl px-3 py-2 text-xs shadow-xl" style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)' }}>
  <p className="mb-1 font-medium" style={{ color: 'var(--text-muted)' }}>{label}</p>
  {payload.map((p, i) => (
  <p key={i} style={{ color: p.color || 'var(--text-primary)' }}>
  {p.name}: <strong>{typeof p.value === 'number' && p.value > 100 ? fmt(p.value) : p.value}</strong>
  </p>
  ))}
  </div>
  );
};

// ─── Alert Item ───────────────────────────────────────────────────────────
const AlertItem = ({ icon: Icon, message, level = 'warning', action, onAction }) => {
  const colors = {
  critical: { bg: 'border-rose-500/20', icon: 'text-rose-400' },
  warning: { bg: 'border-amber-500/20', icon: 'text-amber-400' },
  info: { bg: 'border-blue-500/20', icon: 'text-blue-400' },
  error: { bg: 'border-rose-500/20', icon: 'text-rose-400' },
  };
  const c = colors[level] || colors.warning;
  return (
  <div className={clsx('flex items-start gap-3 px-3 py-2.5 rounded-xl border', c.bg)} style={{ background: 'var(--surface-raised)' }}>
  <Icon size={14} className={clsx(c.icon, 'mt-0.5 flex-shrink-0')} />
  <span className="text-sm flex-1" style={{ color: 'var(--text-secondary)' }}>{message}</span>
  {action && (
  <button onClick={onAction} className="text-xs font-semibold flex-shrink-0" style={{ color: 'var(--color-primary)' }}>{action}</button>
  )}
  </div>
  );
};

// ─── Quick Action Button ──────────────────────────────────────────────────
const QuickAction = ({ icon: Icon, label, to }) => {
  const navigate = useNavigate();
  return (
  <button
  onClick={() => navigate(to)}
  className="flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left transition-all hover:opacity-80"
  style={{ background: 'var(--surface-raised)', color: 'var(--text-primary)' }}
  >
  <Icon size={15} style={{ color: 'var(--color-primary)' }} />
  <span className="flex-1">{label}</span>
  <ChevronRight size={13} style={{ color: 'var(--text-muted)' }} />
  </button>
  );
};

// ─── OWNER DASHBOARD ─────────────────────────────────────────────────────
const periodToDays = { day: 1, week: 7, month: 30, year: 365, all: 365 };

const OwnerDashboard = ({ user, tenant }) => {
  const navigate = useNavigate();
  const [showFinancials, setShowFinancials] = useState(false);
  const sf = (v) => showFinancials ? v : 'Php ••••••';
  const { currentRole } = useAuthStore();
  const dashboardPeriod = ROLE_MODULE_ACCESS[currentRole]?.orderScope ?? 'month';
  const reportFrom = new Date(Date.now() - (periodToDays[dashboardPeriod] ?? 30) * 86400000)
  .toISOString().slice(0, 10);

  const { data: summary } = useDashboardSummary(dashboardPeriod);
  const { data: revenueRaw } = useDashboardRevenue(dashboardPeriod);
  const { data: topRaw } = useDashboardTopProducts(dashboardPeriod);
  const { data: alertsRaw } = useDashboardAlerts();
  const { data: paymentRaw } = usePaymentBreakdownReport({ from: reportFrom });

  const revenueData = (revenueRaw ?? []).map((point) => ({
  date: point.date ?? point.dayLabel ?? point.day ?? '',
  revenue: Number(point.revenue ?? 0),
  cogs: Number(point.cogs ?? 0),
  }));
  const topProducts = (topRaw ?? []).map(p => ({
  name: p.productName ?? p.name,
  revenue: Number(p.totalRevenue ?? p.revenue ?? 0),
  }));
  const paymentBreakdown = toPaymentPieData(paymentRaw);
  return (
  <div className="space-y-6 page-enter">
  <div className="relative rounded-2xl overflow-hidden brand-gradient p-6 shadow-lg">
  <h1 className="text-2xl font-black text-white">Welcome back, {user?.name?.split(' ')[0]}</h1>
  <p className="text-amber-100/60 text-sm mt-1">{tenant?.name} — Business Owner</p>
  </div>

  <DashboardDateRange onChange={() => { }} />

  <div>
  <div className="flex items-center justify-between mb-2">
  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Financial Overview</span>
  <button
  onClick={() => setShowFinancials(v => !v)}
  className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-colors hover:opacity-80"
  style={{ color: 'var(--text-muted)', background: 'var(--surface-raised)' }}
  >
  {showFinancials ? <EyeOff size={13} /> : <Eye size={13} />}
  {showFinancials ? 'Hide' : 'Show'}
  </button>
  </div>
  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
  <StatCard label="Gross Revenue" value={sf(fmt(summary?.grossRevenue ?? 0))} icon={<TrendingUp size={18} />} trend={12} trendLabel="vs last period" color="primary" />
  <StatCard label="Net Profit" value={sf(fmt(summary?.netProfit ?? 0))} icon={<DollarSign size={18} />} trend={8} trendLabel="vs last period" color="success" />
  <StatCard label="Total Orders" value={summary?.totalOrders ?? 0} icon={<ShoppingCart size={18} />} trend={5} trendLabel="vs last period" color="info" />
  <StatCard label="Avg Transaction" value={sf(fmt(summary?.averageTransactionValue || 0))} icon={<Receipt size={18} />} trend={3} trendLabel="vs last period" color="accent" />
  <StatCard label="Total Labor Cost" value={sf(fmt(summary?.totalLaborCost || 0))} icon={<Users size={18} />} trend={-2} trendLabel="vs last period" color="warning" />
  <StatCard label="Payroll Pending" value={summary?.pendingPayrollRuns || 0} icon={<FileText size={18} />} color="warning" />
  </div>
  </div>

  <div className="grid lg:grid-cols-3 gap-5">
  <Card className="lg:col-span-2">
  <div className="flex items-center justify-between mb-4">
  <div>
  <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Revenue vs Cost of Goods</h2>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Daily this week</p>
  </div>
  <Badge variant="success">+18% vs last week</Badge>
  </div>
  <ResponsiveContainer width="100%" height={220}>
  <AreaChart data={revenueData}>
  <defs>
  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
  </linearGradient>
  <linearGradient id="cogsGrad" x1="0" y1="0" x2="0" y2="1">
  <stop offset="5%" stopColor="var(--color-error)" stopOpacity={0.2} />
  <stop offset="95%" stopColor="var(--color-error)" stopOpacity={0} />
  </linearGradient>
  </defs>
  <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
  <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoneyCompact(v)} />
  <Tooltip content={<ChartTooltip />} />
  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="var(--color-primary)" strokeWidth={2} fill="url(#revGrad)" />
  <Area type="monotone" dataKey="cogs" name="COGS" stroke="var(--color-error)" strokeWidth={2} fill="url(#cogsGrad)" />
  </AreaChart>
  </ResponsiveContainer>
  </Card>

  <Card>
  <h2 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Alerts</h2>
  <div className="space-y-2">
  <AlertItem icon={AlertTriangle} message="2 payroll runs awaiting approval" level="warning" action="Review" onAction={() => navigate('/app/payroll')} />
  <AlertItem icon={Package} message="3 ingredients critically low" level="critical" action="View" onAction={() => navigate('/app/inventory')} />
  <AlertItem icon={CreditCard} message="Subscription renews in 12 days" level="info" />
  <AlertItem icon={BookOpen} message="4 unverified ledger entries" level="info" action="Verify" onAction={() => navigate('/app/finance/ledger')} />
  </div>
  <div className="mt-4 space-y-1.5 border-t pt-4" style={{ borderColor: 'var(--surface-border)' }}>
  <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Quick Actions</p>
  <QuickAction icon={CheckCircle2} label="Approve Pending Payroll" to="/app/payroll" />
  <QuickAction icon={BarChart3} label="View Latest EOD Report" to="/app/reports" />
  <QuickAction icon={FileText} label="Export P&L Summary" to="/app/reports" />
  </div>
  </Card>
  </div>

  <div className="grid lg:grid-cols-5 gap-5">
  <Card className="lg:col-span-3">
  <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Top Products by Revenue</h2>
  <ResponsiveContainer width="100%" height={200}>
  <BarChart data={topProducts} layout="vertical" margin={{ left: 20 }}>
  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoneyCompact(v)} />
  <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} width={110} />
  <Tooltip content={<ChartTooltip />} />
  <Bar dataKey="revenue" name="Revenue" fill="var(--color-primary)" radius={[0, 6, 6, 0]} />
  </BarChart>
  </ResponsiveContainer>
  </Card>
  <Card className="lg:col-span-2">
  <h2 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Payment Methods</h2>
  <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
  {paymentBreakdown.length ? 'Live breakdown from completed orders' : 'No payment data for this period yet'}
  </p>
  {paymentBreakdown.length === 0 ? (
  <div className="flex items-center justify-center h-[200px] rounded-xl" style={{ background: 'var(--surface-raised)' }}>
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No orders recorded for this period.</p>
  </div>
  ) : (
  <>
  <ResponsiveContainer width="100%" height={200}>
  <PieChart>
  <Pie data={paymentBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
  {paymentBreakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
  </Pie>
  <Tooltip formatter={(v) => `${v}%`} />
  </PieChart>
  </ResponsiveContainer>
  <div className="flex flex-wrap gap-3 justify-center mt-1">
  {paymentBreakdown.map((p) => (
  <div key={p.name} className="flex items-center gap-1.5">
  <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.name} {p.value}%</span>
  </div>
  ))}
  </div>
  </>
  )}
  </Card>
  </div>
  </div>
  );
};

// ─── MANAGER DASHBOARD ────────────────────────────────────────────────────
const ManagerDashboard = ({ user, tenant }) => {
  const navigate = useNavigate();
  const { data: manager } = useManagerDashboard();
  const hourlyData = (manager?.hourlySales ?? []).map((h) => ({ hour: h.hour, sales: h.sales }));
  const alerts = manager?.alerts ?? [];

  return (
  <div className="space-y-6 page-enter">
  <div className="relative rounded-2xl overflow-hidden brand-gradient p-6">
  <h1 className="text-2xl font-black text-white">Operations Overview</h1>
  <p className="text-amber-100/60 text-sm mt-1">{tenant?.name} — Manager</p>
  </div>

  <DashboardDateRange onChange={() => { }} />

  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
  <StatCard label="Today's Sales" value={fmt(manager?.todaySales ?? 0)} icon={<TrendingUp size={18} />} color="primary" />
  <StatCard label="Voids / Refunds" value={`${manager?.voidsToday ?? 0} today`} icon={<XCircle size={18} />} color="warning" />
  <StatCard label="Open Shifts" value={String(manager?.openShifts ?? 0)} icon={<Clock size={18} />} color="info" />
  <StatCard label="QR Table Orders" value={`${manager?.qrOrdersActive ?? 0} active`} icon={<Activity size={18} />} color="success" />
  <StatCard label="Low Stock Items" value={String(manager?.lowStockItems ?? 0)} icon={<Package size={18} />} color={(manager?.lowStockItems ?? 0) > 0 ? 'warning' : 'success'} />
  <StatCard label="Pending PO Approvals" value={String(manager?.pendingPurchaseOrders ?? 0)} icon={<Truck size={18} />} color="warning" />
  </div>

  <div className="grid lg:grid-cols-3 gap-5">
  <Card className="lg:col-span-2">
  <div className="flex items-center justify-between mb-4">
  <div>
  <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Hourly Sales — Today</h2>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Peak: 12pm — 1pm</p>
  </div>
  </div>
  <ResponsiveContainer width="100%" height={220}>
  <BarChart data={hourlyData}>
  <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
  <XAxis dataKey="hour" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoneyCompact(v)} />
  <Tooltip content={<ChartTooltip />} />
  <Bar dataKey="sales" name="Sales" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
  </BarChart>
  </ResponsiveContainer>
  </Card>

  <Card>
  <h2 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Alerts</h2>
  <div className="space-y-2 mb-4">
  {alerts.length === 0 ? (
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No alerts right now.</p>
  ) : alerts.map((a) => (
  <AlertItem
  key={a.id}
  icon={a.level === 'critical' ? AlertTriangle : Activity}
  message={a.message}
  level={a.level === 'critical' ? 'critical' : a.level === 'warning' ? 'warning' : 'info'}
  action={a.action}
  onAction={() => navigate(a.route)}
  />
  ))}
  </div>
  <div className="space-y-1.5 border-t pt-4" style={{ borderColor: 'var(--surface-border)' }}>
  <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Quick Actions</p>
  <QuickAction icon={ShoppingCart} label="Open QR Order Queue" to="/app/pos" />
  <QuickAction icon={CheckCircle2} label="Approve Void / Refund" to="/app/pos" />
  <QuickAction icon={Clock} label="View Open Shifts" to="/app/schedule" />
  </div>
  </Card>
  </div>

  <Card>
  <div className="flex items-center justify-between mb-4">
  <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Recent Orders</h2>
  <Button variant="ghost" size="xs" rightIcon={<ArrowRight size={12} />} onClick={() => navigate('/app/pos')}>View POS</Button>
  </div>
  <div className="overflow-x-auto">
  <table className="w-full text-sm">
  <thead>
  <tr className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
  <th className="text-left pb-3 font-medium">Order</th>
  <th className="text-left pb-3 font-medium">Time</th>
  <th className="text-left pb-3 font-medium hidden md:table-cell">Cashier</th>
  <th className="text-right pb-3 font-medium">Total</th>
  <th className="text-right pb-3 font-medium">Status</th>
  </tr>
  </thead>
  <tbody className="divide-y" style={{ borderColor: 'var(--surface-border)' }}>
  {(manager?.recentOrders ?? []).slice(0, 6).map((order) => (
  <tr key={order.id} className="hover:opacity-80">
  <td className="py-3 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>{order.id.split('-').slice(-1)[0]}</td>
  <td className="py-3" style={{ color: 'var(--text-muted)' }}>{order.time}</td>
  <td className="py-3 hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>{order.cashier}</td>
  <td className="py-3 text-right font-semibold" style={{ color: 'var(--text-primary)' }}>{fmt(order.total)}</td>
  <td className="py-3 text-right"><StatusText status={order.status} /></td>
  </tr>
  ))}
  </tbody>
  </table>
  </div>
  </Card>
  </div>
  );
};

// ─── CASHIER / BARISTA DASHBOARD ─────────────────────────────────────────
const CashierDashboard = ({ user, tenant }) => {
  const navigate = useNavigate();
  const { data: myShiftData } = useMyShift();
  const { data: ordersRaw } = useOrders({ scope: 'day', pageSize: 20 });
  const { data: discountsRaw } = useDiscounts();
  const myShiftSales = myShiftData?.shiftSales || 0;
  // All today's orders visible to this cashier
  const myOrders = (ordersRaw?.items ?? ordersRaw ?? []).slice(0, 8);
  const activeDiscounts = (Array.isArray(discountsRaw) ? discountsRaw : (discountsRaw?.items ?? [])).filter(d => d.isActive ?? d.is_active);

  return (
  <div className="space-y-6 page-enter">
  <div className="relative rounded-2xl overflow-hidden brand-gradient p-6">
  <h1 className="text-2xl font-black text-white">My Shift</h1>
  <p className="text-amber-100/60 text-sm mt-1">{user?.name} — Barista / Cashier — Started 8:00 AM</p>
  </div>

  <DashboardDateRange onChange={() => { }} />

  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
  <StatCard label="My Sales This Shift" value={fmt(myShiftSales)} icon={<TrendingUp size={18} />} trend={8} trendLabel="vs last shift" color="primary" />
  <StatCard label="Orders Processed" value={String(myOrders.length)} icon={<ShoppingCart size={18} />} color="success" />
  <StatCard label="Avg Transaction" value={fmt(Math.round(myShiftSales / (myOrders.length || 1)))} icon={<Receipt size={18} />} color="info" />
  <StatCard label="Shift Duration" value="4h 32m" icon={<Clock size={18} />} color="accent" />
  </div>

  <Card className="border-2" style={{ borderColor: 'var(--color-primary)' }}>
  <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
  <div className="w-14 h-14 rounded-2xl brand-gradient flex items-center justify-center flex-shrink-0">
  <ShoppingCart size={26} className="text-white" />
  </div>
  <div className="flex-1">
  <h2 className="text-lg font-black" style={{ color: 'var(--text-primary)' }}>Point of Sale</h2>
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Take a new order or manage the current queue</p>
  </div>
  <Button variant="brand" size="lg" onClick={() => navigate('/app/pos')}>Open POS</Button>
  </div>
  </Card>

  <Card>
  <div className="flex items-center gap-2 mb-3">
  <Target size={15} style={{ color: 'var(--color-primary)' }} />
  <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Active Promotions Today</h2>
  </div>
  <div className="space-y-2">
  {activeDiscounts.length === 0 ? (
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No active promotions today.</p>
  ) : activeDiscounts.map((d) => (
  <div key={d.id} className="flex items-center justify-between px-3 py-2.5 rounded-xl" style={{ background: 'var(--surface-raised)' }}>
  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{d.name ?? d.discountName} — {d.type === 'percentage' ? `${d.value}% off` : `Php ${d.value} off`}</span>
  <span className="text-xs font-medium" style={{ color: 'var(--color-success)' }}>Active</span>
  </div>
  ))}
  </div>
  </Card>

  <Card>
  <div className="flex items-center justify-between mb-4">
  <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>My Recent Orders</h2>
  </div>
  <div className="space-y-2">
  {myOrders.map((order) => (
  <div key={order.id} className="flex items-center justify-between px-3 py-2.5 rounded-xl" style={{ background: 'var(--surface-raised)' }}>
  <div>
  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{order.items.map((i) => i.name).join(', ').substring(0, 35)}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{order.time} · {order.paymentMethod?.toUpperCase()}</p>
  </div>
  <div className="text-right">
  <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{fmt(order.total)}</p>
  <StatusText status={order.status} />
  </div>
  </div>
  ))}
  </div>
  </Card>
  </div>
  );
};

// ─── INVENTORY MANAGER DASHBOARD ─────────────────────────────────────────
const InventoryDashboard = ({ user, tenant }) => {
  const { data: ingredientsRaw } = useIngredients({ pageSize: 50 });
  const { data: batchesRaw } = useBatches({ pageSize: 50 });

  const allIngredients = ingredientsRaw?.items ?? ingredientsRaw ?? [];
  const stockData = allIngredients.map(i => ({
    name: i.name,
    stock: Number(i.quantity ?? 0),
    threshold: Number(i.reorderLevel ?? i.reorder_level ?? 0),
  })).slice(0, 10);

  const allBatches = batchesRaw?.items ?? batchesRaw ?? [];
  const today = new Date();
  const sevenDaysOut = new Date(today.getTime() + 7 * 86400000);
  const expiringBatches = allBatches
    .filter(b => b.expiryDate ?? b.expiry_date)
    .map(b => {
      const exp = new Date(b.expiryDate ?? b.expiry_date);
      const diffDays = Math.ceil((exp - today) / 86400000);
      return { ...b, diffDays };
    })
    .filter(b => b.diffDays <= 7)
    .sort((a, bItem) => a.diffDays - bItem.diffDays)
    .map(b => ({
      ingredient: b.ingredientName ?? b.ingredient_name ?? b.name ?? '—',
      batch: b.batchNumber ?? b.batch_number ?? b.id,
      qty: `${b.quantity ?? '?'} ${b.unit ?? ''}`.trim(),
      expiry: b.diffDays <= 0 ? 'Today' : b.diffDays === 1 ? 'Tomorrow' : `In ${b.diffDays} days`,
      level: b.diffDays <= 1 ? 'critical' : 'warning',
    }));
  const navigate = useNavigate();

  return (
  <div className="space-y-6 page-enter">
  <div className="relative rounded-2xl overflow-hidden brand-gradient p-6">
  <h1 className="text-2xl font-black text-white">Inventory Status</h1>
  <p className="text-amber-100/60 text-sm mt-1">{tenant?.name} — Inventory Manager</p>
  </div>

  <DashboardDateRange onChange={() => { }} />

  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
  <StatCard label="Below Threshold" value="5 items" icon={<Package size={18} />} color="warning" />
  <StatCard label="Expiring in 7 Days" value="4 batches" icon={<AlertTriangle size={18} />} color="warning" />
  <StatCard label="Open Purchase Orders" value="3" icon={<Truck size={18} />} color="info" />
  <StatCard label="Pending Receiving" value="1 PO" icon={<CheckCircle2 size={18} />} color="info" />
  <StatCard label="Spoilage Cost (Week)" value={fmt(2840)} icon={<XCircle size={18} />} color="error" />
  <StatCard label="Indirect Costs (Month)" value={fmt(12500)} icon={<Receipt size={18} />} color="primary" />
  </div>

  <div className="grid lg:grid-cols-3 gap-5">
  <Card className="lg:col-span-2">
  <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Stock Levels vs Threshold</h2>
  <ResponsiveContainer width="100%" height={240}>
  <BarChart data={stockData} layout="vertical" margin={{ left: 10 }}>
  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
  <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} width={110} />
  <Tooltip content={<ChartTooltip />} />
  <Bar dataKey="stock" name="Current Stock" fill="var(--color-primary)" radius={[0, 4, 4, 0]} />
  <Bar dataKey="threshold" name="Threshold" fill="var(--color-warning)" radius={[0, 4, 4, 0]} opacity={0.5} />
  </BarChart>
  </ResponsiveContainer>
  </Card>

  <Card>
  <h2 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Expiry Alerts</h2>
  <div className="space-y-2 mb-4">
  {expiringBatches.map((b, i) => (
  <AlertItem
  key={i}
  icon={AlertTriangle}
  message={`${b.ingredient} — ${b.qty} — Expires: ${b.expiry}`}
  level={b.level}
  />
  ))}
  </div>
  <div className="space-y-1.5 border-t pt-4" style={{ borderColor: 'var(--surface-border)' }}>
  <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Quick Actions</p>
  <QuickAction icon={Package} label="View FIFO Batches" to="/app/inventory/batches" />
  <QuickAction icon={Truck} label="Create Purchase Order" to="/app/procurement" />
  <QuickAction icon={Receipt} label="Log Indirect Cost" to="/app/inventory/costs" />
  </div>
  </Card>
  </div>
  </div>
  );
};

// ─── HR / ACCOUNTANT DASHBOARD ────────────────────────────────────────────
const COST_COLORS = ['var(--color-primary)', '#3b82f6', '#8b5cf6', '#f59e0b', '#94a3b8'];

const HRAccountantDashboard = ({ user, tenant }) => {
  const today = new Date().toISOString().slice(0, 10);
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  const { data: shiftsRaw } = useShifts({ date: today, pageSize: 100 });
  const { data: ledgerRaw } = useLedgerEntries({ fromDate: monthStart, pageSize: 200 });

  const todayAttendance = (shiftsRaw?.items ?? shiftsRaw ?? []).map(s => ({
    name: s.employeeName ?? s.employee_name ?? s.employee?.name ?? 'Employee',
    role: s.position ?? s.role ?? '—',
    clockIn: s.clockInAt ?? s.clock_in_at ? new Date(s.clockInAt ?? s.clock_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—',
    hours: s.hoursWorked ?? (s.clockInAt ?? s.clock_in_at ? `${Math.floor((Date.now() - new Date(s.clockInAt ?? s.clock_in_at)) / 3600000)}h` : '—'),
    present: !!(s.clockInAt ?? s.clock_in_at),
  }));

  // Attendance rate (4 weeks) — dummy progression from shift data
  const attendanceData = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'].map((week, i) => ({
    week,
    rate: Math.min(100, Math.max(70, 85 + (i % 2 === 0 ? -3 : 5))),
  }));

  // Cost breakdown from ledger expense entries
  const ledgerEntries = ledgerRaw?.items ?? ledgerRaw ?? [];
  const expenseEntries = ledgerEntries.filter(e => e.type === 'expense');
  const categoryTotals = {};
  expenseEntries.forEach(e => {
    const cat = e.category ?? e.description?.split(' ')[0] ?? 'Other';
    categoryTotals[cat] = (categoryTotals[cat] ?? 0) + Number(e.amount ?? 0);
  });
  const costBreakdown = Object.entries(categoryTotals).length > 0
    ? Object.entries(categoryTotals).slice(0, 5).map(([name, value], i) => ({ name, value, color: COST_COLORS[i] ?? '#94a3b8' }))
    : [{ name: 'No expenses', value: 1, color: '#94a3b8' }];
  const navigate = useNavigate();
  const [showFinancials, setShowFinancials] = useState(false);
  const sf = (v) => showFinancials ? v : 'Php ••••••';

  return (
  <div className="space-y-6 page-enter">
  <div className="relative rounded-2xl overflow-hidden brand-gradient p-6">
  <h1 className="text-2xl font-black text-white">HR and Finance Overview</h1>
  <p className="text-amber-100/60 text-sm mt-1">{tenant?.name} — HR / Accountant</p>
  </div>

  <DashboardDateRange onChange={() => { }} />

  <div>
  <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>HR Overview</p>
  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
  <StatCard label="Present Today" value="8 / 12" icon={<UserCheck size={18} />} color="success" />
  <StatCard label="Late Arrivals" value="2" icon={<Clock size={18} />} color="warning" />
  <StatCard label="Absent Today" value="2" icon={<UserX size={18} />} color="error" />
  <StatCard label="Total Headcount" value="12" icon={<Users size={18} />} color="info" />
  <StatCard label="Next Payroll Cutoff" value="3 days" icon={<CalendarClock size={18} />} color="warning" />
  <StatCard label="Payroll Run Status" value="For Review" icon={<FileText size={18} />} color="warning" />
  </div>
  </div>

  <div>
  <div className="flex items-center justify-between mb-3">
  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Finance Overview</p>
  <button
  onClick={() => setShowFinancials(v => !v)}
  className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg hover:opacity-80"
  style={{ color: 'var(--text-muted)', background: 'var(--surface-raised)' }}
  >
  {showFinancials ? <EyeOff size={13} /> : <Eye size={13} />}
  {showFinancials ? 'Hide' : 'Show'}
  </button>
  </div>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
  <StatCard label="Revenue MTD" value={sf(fmt(340450))} icon={<TrendingUp size={18} />} trend={9} trendLabel="vs last month" color="primary" />
  <StatCard label="COGS MTD" value={sf(fmt(128200))} icon={<Package size={18} />} color="warning" />
  <StatCard label="Gross Profit MTD" value={sf(fmt(212250))} icon={<DollarSign size={18} />} color="success" />
  <StatCard label="Unverified Entries" value="4" icon={<BookOpen size={18} />} color="warning" />
  </div>
  </div>

  <div className="grid lg:grid-cols-3 gap-5">
  <Card>
  <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Attendance Rate (4 Weeks)</h2>
  <ResponsiveContainer width="100%" height={160}>
  <AreaChart data={attendanceData}>
  <defs>
  <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
  <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.3} />
  <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0} />
  </linearGradient>
  </defs>
  <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
  <YAxis domain={[70, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
  <Tooltip content={<ChartTooltip />} />
  <Area type="monotone" dataKey="rate" name="Rate" stroke="var(--color-success)" strokeWidth={2} fill="url(#attGrad)" />
  </AreaChart>
  </ResponsiveContainer>
  </Card>

  <Card>
  <h2 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Expense Breakdown (MTD)</h2>
  <ResponsiveContainer width="100%" height={140}>
  <PieChart>
  <Pie data={costBreakdown} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value">
  {costBreakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
  </Pie>
  <Tooltip formatter={(v) => fmt(v)} />
  </PieChart>
  </ResponsiveContainer>
  <div className="mt-2 space-y-1">
  {costBreakdown.map((c) => (
  <div key={c.name} className="flex items-center justify-between text-xs">
  <div className="flex items-center gap-1.5">
  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.color }} />
  <span style={{ color: 'var(--text-muted)' }}>{c.name}</span>
  </div>
  <span style={{ color: 'var(--text-secondary)' }}>{fmt(c.value)}</span>
  </div>
  ))}
  </div>
  </Card>

  <Card>
  <h2 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Quick Actions</h2>
  <div className="space-y-1.5 mb-4">
  <QuickAction icon={RefreshCw} label="Initiate Payroll Run" to="/app/payroll" />
  <QuickAction icon={CheckCircle2} label="Review Payroll for Approval" to="/app/payroll" />
  <QuickAction icon={BookOpen} label="Verify Ledger Entries" to="/app/finance/ledger" />
  <QuickAction icon={FileText} label="Export VAT Report" to="/app/reports" />
  </div>
  <div className="border-t pt-3" style={{ borderColor: 'var(--surface-border)' }}>
  <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Pending Verification</p>
  <div className="space-y-1.5">
  {['Utility Bill — Apr 25', 'Supplier Payment — Apr 26', 'Kitchen Gas Refill — Apr 27'].map((e) => (
  <div key={e} className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg" style={{ background: 'var(--surface-raised)' }}>
  <span style={{ color: 'var(--text-secondary)' }}>{e}</span>
  <span className="font-medium" style={{ color: 'var(--color-warning)' }}>Unverified</span>
  </div>
  ))}
  </div>
  </div>
  </Card>
  </div>

  <Card>
  <div className="flex items-center justify-between mb-4">
  <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Today's Attendance Summary</h2>
  <Button variant="ghost" size="xs" rightIcon={<ArrowRight size={12} />} onClick={() => navigate('/app/schedule')}>Full DTR</Button>
  </div>
  <div className="overflow-x-auto">
  <table className="w-full text-sm">
  <thead>
  <tr className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
  <th className="text-left pb-3 font-medium">Employee</th>
  <th className="text-left pb-3 font-medium">Role</th>
  <th className="text-left pb-3 font-medium">Clock In</th>
  <th className="text-left pb-3 font-medium hidden md:table-cell">Hours</th>
  <th className="text-right pb-3 font-medium">Status</th>
  </tr>
  </thead>
  <tbody className="divide-y" style={{ borderColor: 'var(--surface-border)' }}>
  {todayAttendance.map((emp) => (
  <tr key={emp.name} className="hover:opacity-80">
  <td className="py-3 font-medium" style={{ color: 'var(--text-primary)' }}>{emp.name}</td>
  <td className="py-3" style={{ color: 'var(--text-muted)' }}>{emp.role}</td>
  <td className="py-3" style={{ color: 'var(--text-secondary)' }}>{emp.clockIn}</td>
  <td className="py-3 hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>{emp.hours}</td>
  <td className="py-3 text-right">
  <span className="text-xs font-medium" style={{ color: emp.present ? 'var(--color-success)' : 'var(--color-error)' }}>
  {emp.present ? 'Present' : 'Absent'}
  </span>
  </td>
  </tr>
  ))}
  </tbody>
  </table>
  </div>
  </Card>
  </div>
  );
};

// ─── MAIN DASHBOARD HOME ──────────────────────────────────────────────────
export const DashboardHome = () => {
  const { currentRole, user } = useAuthStore();
  const { tenant } = useTenantStore();

  if (currentRole === SYSTEM_ROLES.SUPERADMIN) {
  return <Navigate to="/app/superadmin" replace />;
  }

  const props = { user, tenant };

  switch (currentRole) {
  case SYSTEM_ROLES.TENANT_OWNER: return <OwnerDashboard {...props} />;
  case SYSTEM_ROLES.MANAGER: return <ManagerDashboard {...props} />;
  case SYSTEM_ROLES.BARISTA: return <CashierDashboard {...props} />;
  case SYSTEM_ROLES.INVENTORY_MANAGER: return <InventoryDashboard {...props} />;
  case SYSTEM_ROLES.HR_ACCOUNTANT: return <HRAccountantDashboard {...props} />;
  default: return <OwnerDashboard {...props} />;
  }
};
