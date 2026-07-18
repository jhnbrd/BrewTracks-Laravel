// --- Order List Page (Module 1B) -------------------------------------------
// Displays order history filtered by role-based date scope (orderScope).
// Barista = today only | Weekly = 7 days | Monthly = 30 days | All = unrestricted.

import { useState, useMemo } from 'react';
import { useOrders } from '../../../hooks/useApi';
import { useRealtimeInvalidation } from '../../../hooks/useRealtimeInvalidation';
import { useAuthStore, ROLE_MODULE_ACCESS } from '../../../store/useAuthStore';
import { SidePanel } from '../../../components/ui/SidePanel';
import { StatusText } from '../../../components/ui/StatusText';
import { SectionHeader } from '../../../components/ui/index';
import { CollapsibleFilters } from '../../../components/shared/CollapsibleFilters';
import { DashboardDateRange } from '../../../components/shared/DashboardDateRange';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { Search, X, Receipt, Clock, CreditCard, User, ChevronUp, ChevronDown } from 'lucide-react';

// Map cashier IDs to names
const CASHIER_MAP = {
  'emp-001': 'Lena Reyes',
  'emp-002': 'Marco Dela Cruz',
  'emp-003': 'Sofia Tan',
  'emp-004': 'Jerome Santos',
  'emp-005': 'Maria Garcia',
  'emp-006': 'Alex Navarro',
};

const PAYMENT_LABELS = {
  cash: 'Cash',
  gcash: 'GCash',
  maya: 'Maya',
  card: 'Card',
  qr: 'QR Code',
};

const PAYMENT_COLORS = {
  cash: '#22c55e',
  gcash: '#3b82f6',
  maya: '#a855f7',
  card: '#f59e0b',
  qr: '#06b6d4',
};

const STATUS_OPTIONS = ['all', 'completed', 'voided', 'pending', 'refunded'];
const ORDER_TYPE_LABELS = { 'dine-in': 'Dine-in', takeout: 'Takeout', delivery: 'Delivery' };

/** Compute the earliest allowed date for the given orderScope */
function getScopeCutoff(scope) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (scope === 'day') return d;
  if (scope === 'week') { d.setDate(d.getDate() - 6); return d; }
  if (scope === 'month') { d.setDate(d.getDate() - 29); return d; }
  return null; // 'all'  no cutoff
}

const SCOPE_LABELS = {
  day: 'Showing today\'s orders only',
  week: 'Showing last 7 days',
  month: 'Showing last 30 days',
  all: null,
};

export const OrdersPage = () => {
  const { currentRole } = useAuthStore();
  const roleInfo = ROLE_MODULE_ACCESS[currentRole];
  const orderScope = roleInfo?.orderScope ?? 'all';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [sortCol, setSortCol] = useState('datetime');
  const [sortDir, setSortDir] = useState('desc');
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const status = statusFilter === 'all' ? undefined : statusFilter;

  const { data: ordersData, isLoading } = useOrders({
  scope: orderScope,
  status,
  pageSize: 200,
  });

  const realtimeEvents = useMemo(() => ({
  OrdersChanged: [['orders'], ['dashboard']],
  OrderStatusChanged: [['orders'], ['dashboard']],
  NewOrder: [['orders'], ['dashboard']],
  }), []);
  const { isLive } = useRealtimeInvalidation({
  hubPath: '/hubs/operations',
  eventsToInvalidate: realtimeEvents,
  });

  const rawOrders = ordersData?.items ?? ordersData ?? [];

  // Normalize API order shape to UI shape
  const allOrders = rawOrders.map(o => ({
  id: o.orderNumber ?? o.orderId?.toString() ?? '',
  date: o.createdAt ? o.createdAt.substring(0, 10) : '',
  time: o.createdAt ? o.createdAt.substring(11, 16) : '',
  status: o.status?.toLowerCase() ?? 'completed',
  total: o.totalAmount ?? o.total ?? 0,
  cashier: o.cashierName ?? o.cashierUserId ?? '',
  paymentMethod: o.paymentMethod ?? 'cash',
  orderType: o.orderType ?? 'dine_in',
  items: (o.items ?? []).map(item => ({
  ...item,
  name: item.productName ?? item.name ?? '',
  quantity: item.quantity ?? item.qty ?? 0,
  unitPrice: item.unitPrice ?? item.price ?? 0,
  })),
  subtotal: o.subtotalAmount ?? o.subtotal ?? 0,
  discount: o.discountAmount ?? o.discount ?? 0,
  tax: o.taxAmount ?? o.vat ?? o.tax ?? 0,
  _raw: o,
  }));

  const handleSort = (col) => {
  if (sortCol === col) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
  else { setSortCol(col); setSortDir('asc'); }
  };

  const filteredOrders = useMemo(() => {
  return allOrders
  .filter(o => {
  if (search) {
  const q = search.toLowerCase();
  if (!o.id.toLowerCase().includes(q) && !o.cashier.toLowerCase().includes(q)) return false;
  }
  if (dateRange.start && dateRange.end) {
  const d = new Date(o.date + 'T00:00:00');
  if (d < dateRange.start || d > dateRange.end) return false;
  }
  const cutoff = getScopeCutoff(orderScope);
  if (cutoff) {
  const d = new Date(o.date + 'T00:00:00');
  if (d < cutoff) return false;
  }
  return true;
  })
  .sort((a, b) => {
  let av, bv;
  if (sortCol === 'total') { av = a.total; bv = b.total; }
  else { av = a.date + 'T' + a.time; bv = b.date + 'T' + b.time; }
  if (av === bv) return 0;
  if (sortDir === 'asc') return av < bv ? -1 : 1;
  return av > bv ? -1 : 1;
  });
  }, [allOrders, search, sortCol, sortDir, dateRange, orderScope]);

  const { page, setPage, pageSize, setPageSize, totalPages, paged, total } = usePagination(filteredOrders);

  const ordersContent = (() => {
  if (isLoading) {
  return (
  <div className="py-16 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
  Loading orders...
  </div>
  );
  }
  if (filteredOrders.length === 0) {
  return (
  <div className="py-16 text-center">
  <Receipt size={28} className="mx-auto mb-3 opacity-30" style={{ color: 'var(--text-muted)' }} />
  <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>No orders found</p>
  <p className="text-xs mt-1" style={{ color: 'var(--text-disabled)' }}>Try adjusting your filters or search query</p>
  </div>
  );
  }

  return (
  <div className="overflow-x-auto">
  <table className="w-full text-sm">
  <thead>
  <tr style={{ borderBottom: '1px solid var(--surface-border)' }}>
  {[{ key: 'id', label: 'Order #' }, { key: 'datetime', label: 'Date / Time' }, { key: 'cashier', label: 'Cashier' }, { key: 'items', label: 'Items' }, { key: 'total', label: 'Total' }, { key: 'payment', label: 'Payment' }, { key: 'type', label: 'Type' }, { key: 'status', label: 'Status' }].map(h => (
  <th
  key={h.key}
  onClick={['datetime', 'total'].includes(h.key) ? () => handleSort(h.key) : undefined}
  className={['datetime', 'total'].includes(h.key) ? 'text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide cursor-pointer select-none whitespace-nowrap hover:opacity-80' : 'text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide whitespace-nowrap'}
  style={{ color: 'var(--text-muted)' }}
  >
  {h.label}
  {['datetime', 'total'].includes(h.key) && sortCol === h.key && (
  sortDir === 'asc' ? <ChevronUp size={11} className="inline ml-1 opacity-70" /> : <ChevronDown size={11} className="inline ml-1 opacity-70" />
  )}
  </th>
  ))}
  </tr>
  </thead>
  <tbody>
  {paged.map((order, i) => (
  <tr
  key={order.id}
  onClick={() => setSelectedOrder(order)}
  className="cursor-pointer transition-colors"
  style={{
  borderBottom: i < paged.length - 1 ? '1px solid var(--surface-border)' : 'none',
  }}
  onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-raised)'; }}
  onMouseLeave={e => { e.currentTarget.style.background = ''; }}
  >
  <td className="px-4 py-3">
  <span className="font-mono text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>
  {order.id}
  </span>
  </td>
  <td className="px-4 py-3" style={{ color: 'var(--text-secondary)' }}>
  <span>{order.date}</span>
  <span className="ml-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>{order.time}</span>
  </td>
  <td className="px-4 py-3" style={{ color: 'var(--text-secondary)' }}>
  {CASHIER_MAP[order.cashier] ?? order.cashier}
  </td>
  <td className="px-4 py-3 text-center" style={{ color: 'var(--text-secondary)' }}>
  {order.items.reduce((s, it) => s + (it.quantity ?? 0), 0)}
  </td>
  <td className="px-4 py-3 font-semibold" style={{ color: 'var(--text-primary)' }}>
  Php{order.total.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
  </td>
  <td className="px-4 py-3">
  <span className="text-xs font-semibold" style={{ color: PAYMENT_COLORS[order.paymentMethod] ?? 'var(--text-secondary)' }}>
  {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
  </span>
  </td>
  <td className="px-4 py-3 capitalize text-xs" style={{ color: 'var(--text-secondary)' }}>
  {ORDER_TYPE_LABELS[order.orderType] ?? order.orderType}
  </td>
  <td className="px-4 py-3">
  <StatusText status={order.status} />
  </td>
  </tr>
  ))}
  </tbody>
  </table>
  </div>
  );
  })();

  const totalRevenue = filteredOrders
  .filter(o => o.status === 'completed')
  .reduce((sum, o) => sum + o.total, 0);

  const scopeBanner = SCOPE_LABELS[orderScope];

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Order List"
  subtitle="Complete transaction history for your store"
  actions={
  isLive ? (
  <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full"
  style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.3)' }}>
  LIVE
  </span>
  ) : null
  }
  />

  {/* Scope restriction banner */}
  {scopeBanner && (
  <div className="px-4 py-2.5 rounded-xl text-sm flex items-center gap-2" style={{ background: 'color-mix(in srgb, var(--color-primary) 10%, transparent)', color: 'var(--color-primary)' }}>
  <Clock size={14} />
  <span className="font-medium">{scopeBanner}</span>
  <span style={{ color: 'var(--text-muted)' }}> your role restricts the visible date range</span>
  </div>
  )}

  {/* Summary stat */}
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
  {[
  { label: 'Total Orders', value: filteredOrders.length, },
  { label: 'Completed', value: filteredOrders.filter(o => o.status === 'completed').length, color: '#22c55e' },
  { label: 'Voided', value: filteredOrders.filter(o => o.status === 'voided').length, color: '#ef4444' },
  { label: 'Revenue', value: `Php ${totalRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
  ].map(stat => (
  <div key={stat.label} className="rounded-xl p-4" style={{ background: 'var(--surface-card)', border: '1px solid var(--surface-border)' }}>
  <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{stat.label}</p>
  <p className="text-xl font-black" style={{ color: stat.color ?? 'var(--text-primary)' }}>{stat.value}</p>
  </div>
  ))}
  </div>

  {/* Date Range */}
  <DashboardDateRange onChange={(r) => setDateRange({ start: r.start, end: r.end })} />

  {/* Filters row */}
  <CollapsibleFilters
  label="Status"
  leading={
  <div className="relative w-full">
  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
  <input
  type="text"
  placeholder="Search order # or cashier..."
  value={search}
  onChange={e => setSearch(e.target.value)}
  className="w-full pl-9 pr-9 py-2 rounded-xl text-sm outline-none transition-all"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  {search && (
  <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
  <X size={13} />
  </button>
  )}
  </div>
  }
  >
  <div className="flex gap-1 flex-wrap">
  {STATUS_OPTIONS.map(s => (
  <button
  key={s}
  onClick={() => setStatusFilter(s)}
  className="px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all"
  style={{
  background: statusFilter === s ? 'color-mix(in srgb, var(--color-primary) 15%, transparent)' : 'var(--surface-raised)',
  color: statusFilter === s ? 'var(--color-primary)' : 'var(--text-secondary)',
  border: `1px solid ${statusFilter === s ? 'var(--color-primary)' : 'var(--surface-border)'}`,
  }}
  >
  {s === 'all' ? 'All Statuses' : s}
  </button>
  ))}
  </div>
  </CollapsibleFilters>

  {/* Orders table */}
  <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface-card)', border: '1px solid var(--surface-border)' }}>
  {ordersContent}
  {total > 0 && (
  <div className="px-4 pb-4">
  <Pagination page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} total={total} totalPages={totalPages} />
  </div>
  )}
  </div>

  {/* Order detail side panel */}
  <SidePanel
  isOpen={!!selectedOrder}
  onClose={() => setSelectedOrder(null)}
  title={`Order ${selectedOrder?.id ?? ''}`}
  width="w-full sm:w-[440px]"
  >
  {selectedOrder && <OrderDetail order={selectedOrder} />}
  </SidePanel>
  </div>
  );
};

// --- Order Detail (inside SidePanel) --------------------------------------
const OrderDetail = ({ order }) => {
  return (
  <div className="p-5 space-y-5" style={{ color: 'var(--text-primary)' }}>
  {/* Meta row */}
  <div className="grid grid-cols-2 gap-3">
  {[
  { icon: Clock, label: 'Date & Time', value: `${order.date} at ${order.time}` },
  { icon: User, label: 'Cashier', value: CASHIER_MAP[order.cashier] ?? order.cashier },
  { icon: CreditCard, label: 'Payment', value: PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod },
  { icon: Receipt, label: 'Order Type', value: ORDER_TYPE_LABELS[order.orderType] ?? order.orderType },
  ].map(({ icon: Icon, label, value }) => (
  <div key={label} className="rounded-xl p-3" style={{ background: 'var(--surface-raised)' }}>
  <div className="flex items-center gap-1.5 mb-1">
  <Icon size={12} style={{ color: 'var(--text-muted)' }} />
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
  </div>
  <p className="text-sm font-semibold capitalize">{value}</p>
  </div>
  ))}
  </div>

  {/* Status */}
  <div className="flex items-center gap-2">
  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Status:</span>
  <StatusText status={order.status} />
  </div>

  {/* Items list */}
  <div>
  <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
  Items Ordered
  </p>
  <div className="space-y-1">
  {order.items.map((item, i) => (
  <div key={`${item.name}-${item.quantity}-${item.unitPrice}-${i}`} className="flex items-center justify-between py-2"
  style={{ borderBottom: i < order.items.length - 1 ? '1px solid var(--surface-border)' : 'none' }}>
  <div>
  <span className="text-sm font-medium">{item.name}</span>
  <span className="ml-2 text-xs" style={{ color: 'var(--text-muted)' }}>× {item.quantity || 0}</span>
  </div>
  <span className="text-sm font-semibold">
  Php{((item.quantity || 0) * (item.unitPrice || 0)).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
  </span>
  </div>
  ))}
  </div>
  </div>

  {/* Totals */}
  <div className="rounded-xl p-4 space-y-2" style={{ background: 'var(--surface-raised)' }}>
  <div className="flex justify-between text-sm">
  <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
  <span>Php{order.subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
  </div>
  {order.discount > 0 && (
  <div className="flex justify-between text-sm text-error">
  <span>Discount</span>
  <span>-Php{order.discount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
  </div>
  )}
  <div className="flex justify-between text-sm">
  <span style={{ color: 'var(--text-muted)' }}>VAT (12%)</span>
  <span>Php{order.tax.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
  </div>
  <div className="flex justify-between text-base font-black pt-2" style={{ borderTop: '1px solid var(--surface-border)' }}>
  <span>Total</span>
  <span style={{ color: 'var(--color-primary)' }}>
  Php{order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
  </span>
  </div>
  </div>
  </div>
  );
};
