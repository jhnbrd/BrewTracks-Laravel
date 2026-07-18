import { useState } from 'react';
import { useBestSellersReport } from '../../../../hooks/useApi';
import { DashboardDateRange } from '../../../../components/shared/DashboardDateRange';
import { SectionHeader, Card, Button } from '../../../../components/ui/index';
import { TrendingUp, TrendingDown, Minus, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { formatMoney } from '../../../../utils/formatMoney';
import { downloadCsv } from '../../../../utils/exportCsv';

const fmt = (n) => formatMoney(n, 0);

const toISO = (d) => (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10);

const TrendIcon = ({ trend }) => {
  if (trend === 'growing') return <TrendingUp size={13} className="text-success" />;
  if (trend === 'declining') return <TrendingDown size={13} className="text-error" />;
  return <Minus size={13} style={{ color: 'var(--text-muted)' }} />;
};

const TrendText = ({ trend }) => {
  if (trend === 'growing') return <span className="text-success font-medium" style={{ fontSize: 12 }}>Growing</span>;
  if (trend === 'declining') return <span className="text-error font-medium" style={{ fontSize: 12 }}>Declining</span>;
  return <span className="font-medium" style={{ fontSize: 12, color: 'var(--text-muted)' }}>Stable</span>;
};

export const BestSellersReport = () => {
  const [sort, setSort] = useState('revenue');
  const [dateRange, setDateRange] = useState({ start: new Date(new Date().getFullYear(), new Date().getMonth(), 1), end: new Date() });
  const { data: rawData } = useBestSellersReport({ from: toISO(dateRange.start), to: toISO(dateRange.end) });
  const bestSellers = (rawData?.items ?? rawData ?? []).map(p => ({
  rank: p.rank ?? 0, name: p.productName ?? p.name, category: p.category ?? '',
  revenue: p.totalRevenue ?? p.revenue ?? 0, qtySold: p.quantitySold ?? p.qtySold ?? 0,
  avgPrice: p.avgPrice ?? 0, trend: p.trend ?? 'stable',
  }));

  const sorted = [...bestSellers].sort((a, b) => b[sort] - a[sort]);
  const top10Rev = [...bestSellers].sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  const top10Qty = [...bestSellers].sort((a, b) => b.qtySold - a.qtySold).slice(0, 10);

  const exportReport = () => {
  downloadCsv(
  `best-sellers-${new Date().toISOString().slice(0, 10)}.csv`,
  ['Rank', 'Product', 'Category', 'Qty Sold', 'Revenue', 'Trend'],
  sorted.map((p, i) => [i + 1, p.name, p.category, p.qtySold, p.revenue, p.trend]),
  );
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Best Sellers Report"
  subtitle="Top-performing products by revenue and quantity"
  actions={
  <Button variant="outline" size="sm" leftIcon={<Download size={13} />} onClick={exportReport}>Export</Button>
  }
  />

  <DashboardDateRange onChange={(range) => setDateRange(range)} />

  {/* Charts */}
  <div className="grid lg:grid-cols-2 gap-5">
  <Card>
  <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Top 10 by Revenue</h3>
  <ResponsiveContainer width="100%" height={220}>
  <BarChart data={top10Rev} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
  <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" horizontal={false} />
  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `Php ${(v / 1000).toFixed(0)}k`} />
  <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} width={80} />
  <Tooltip
  contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 8 }}
  formatter={(v) => fmt(v)}
  />
  <Bar dataKey="revenue" name="Revenue" fill="var(--color-primary)" radius={[0, 3, 3, 0]} />
  </BarChart>
  </ResponsiveContainer>
  </Card>
  <Card>
  <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Top 10 by Quantity Sold</h3>
  <ResponsiveContainer width="100%" height={220}>
  <BarChart data={top10Qty} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
  <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" horizontal={false} />
  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
  <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} width={80} />
  <Tooltip
  contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 8 }}
  />
  <Bar dataKey="qtySold" name="Qty Sold" fill="var(--color-info)" radius={[0, 3, 3, 0]} />
  </BarChart>
  </ResponsiveContainer>
  </Card>
  </div>

  {/* Sort */}
  <div className="flex gap-2">
  {['revenue', 'qtySold', 'margin'].map((s) => (
  <button key={s} onClick={() => setSort(s)}
  className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all"
  style={{
  background: sort === s ? 'var(--color-primary)' : 'var(--surface-raised)',
  color: sort === s ? '#fff' : 'var(--text-muted)',
  }}>
  Sort by {s === 'qtySold' ? 'Quantity' : s.charAt(0).toUpperCase() + s.slice(1)}
  </button>
  ))}
  </div>

  {/* Table */}
  <div className="table-container">
  <table>
  <thead>
  <tr>
  <th>#</th>
  <th>Product</th>
  <th>Category</th>
  <th>Qty Sold</th>
  <th>Revenue</th>
  <th className="hidden md:table-cell">COGS</th>
  <th>Margin %</th>
  <th>Trend</th>
  </tr>
  </thead>
  <tbody>
  {sorted.map((p, i) => (
  <tr key={p.id}>
  <td className="font-bold text-sm" style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
  <td className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{p.name}</td>
  <td className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.category}</td>
  <td className="font-medium" style={{ color: 'var(--text-primary)' }}>{p.qtySold}</td>
  <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{fmt(p.revenue)}</td>
  <td className="hidden md:table-cell text-sm" style={{ color: 'var(--text-muted)' }}>{fmt(p.cogs ?? 0)}</td>
  <td className="font-medium text-success">{(p.margin ?? 0).toFixed(1)}%</td>
  <td>
  <div className="flex items-center gap-1">
  <TrendIcon trend={p.trend} />
  <TrendText trend={p.trend} />
  </div>
  </td>
  </tr>
  ))}
  </tbody>
  </table>
  </div>
  </div>
  );
};
