// --- Overhead Analysis Report ---------------------------------------------

import { useOverheadAnalysisReport } from '../../../../hooks/useApi';
import { DashboardDateRange } from '../../../../components/shared/DashboardDateRange';
import { SectionHeader, Card, Button } from '../../../../components/ui/index';
import { Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

import { formatMoney } from '../../../../utils/formatMoney';
import { downloadCsv } from '../../../../utils/exportCsv';

const fmt = (n) => formatMoney(n, 0);

const CATS = [
  { key: 'payroll', label: 'Payroll', color: 'var(--color-primary)' },
  { key: 'rent', label: 'Rent', color: 'var(--color-info)' },
  { key: 'utilities', label: 'Utilities', color: 'var(--color-warning)' },
  { key: 'maintenance', label: 'Maintenance', color: 'var(--color-error)' },
  { key: 'marketing', label: 'Marketing', color: '#a855f7' },
  { key: 'other', label: 'Other', color: '#64748b' },
];


const toISO = (d) => (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10);

export const OverheadAnalysisReport = () => {
  const [dateRange, setDateRange] = useState({ start: new Date(new Date().getFullYear(), new Date().getMonth(), 1), end: new Date() });
  const { data: apiData } = useOverheadAnalysisReport({ from: toISO(dateRange.start), to: toISO(dateRange.end) });
  const overheadData = Array.isArray(apiData) ? apiData : (apiData?.items ?? []);
  const latest = overheadData[overheadData.length - 1] ?? {};
  const prev = overheadData[overheadData.length - 2] ?? {};
  const latestTotal = CATS.reduce((s, c) => s + (latest[c.key] ?? 0), 0);
  const prevTotal = CATS.reduce((s, c) => s + (prev[c.key] ?? 0), 0);
  const pctChange = prevTotal > 0 ? ((latestTotal - prevTotal) / prevTotal * 100).toFixed(1) : '0.0';

  const exportReport = () => {
  downloadCsv(
  `overhead-analysis-${new Date().toISOString().slice(0, 10)}.csv`,
  ['Month', ...CATS.map((c) => c.label), 'Total'],
  overheadData.map((row) => [
  row.month ?? '',
  ...CATS.map((c) => row[c.key] ?? 0),
  CATS.reduce((s, c) => s + (row[c.key] ?? 0), 0),
  ]),
  );
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Overhead Analysis"
  subtitle="Monthly operating expense breakdown and trends"
  actions={<Button variant="outline" size="sm" leftIcon={<Download size={13} />} onClick={exportReport}>Export</Button>}
  />

  <DashboardDateRange onChange={(range) => setDateRange(range)} />

  {/* Summary cards */}
  <div className="grid sm:grid-cols-3 gap-4">
  <Card className="text-center py-4">
  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Total Overhead ({latest.month})</p>
  <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{fmt(latestTotal)}</p>
  </Card>
  <Card className="text-center py-4">
  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Previous Month</p>
  <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{fmt(prevTotal)}</p>
  </Card>
  <Card className="text-center py-4">
  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Month-on-Month Change</p>
  <p className={`text-2xl font-bold ${pctChange >= 0 ? 'text-error' : 'text-success'}`}>
  {pctChange >= 0 ? '+' : ''}{pctChange}%
  </p>
  </Card>
  </div>

  {/* Stacked bar */}
  <Card>
  <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Monthly Overhead Breakdown</h3>
  <ResponsiveContainer width="100%" height={250}>
  <BarChart data={overheadData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
  <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
  <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} axisLine={false} tickLine={false} />
  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `Php ${(v / 1000).toFixed(0)}k`} />
  <Tooltip
  contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 8 }}
  formatter={(v, name) => [fmt(v), name]}
  />
  <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-muted)' }} />
  {CATS.map((c) => (
  <Bar key={c.key} dataKey={c.key} name={c.label} stackId="a" fill={c.color} />
  ))}
  </BarChart>
  </ResponsiveContainer>
  </Card>

  {/* Latest month breakdown */}
  <Card>
  <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Latest Month Breakdown  {latest.month}</h3>
  <div className="space-y-2.5">
  {CATS.map((c) => {
  const val = latest[c.key] ?? 0;
  const pct = latestTotal > 0 ? (val / latestTotal * 100).toFixed(1) : 0;
  return (
  <div key={c.key}>
  <div className="flex justify-between text-sm mb-1">
  <span style={{ color: 'var(--text-primary)' }}>{c.label}</span>
  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{fmt(val)} <span style={{ color: 'var(--text-muted)' }}>({pct}%)</span></span>
  </div>
  <div className="rounded-full h-1.5 w-full" style={{ background: 'var(--surface-overlay)' }}>
  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: c.color }} />
  </div>
  </div>
  );
  })}
  </div>
  </Card>
  </div>
  );
};
