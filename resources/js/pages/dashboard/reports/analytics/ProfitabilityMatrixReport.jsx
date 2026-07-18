// --- Profitability Matrix Report ------------------------------------------
// 2x2 scatter plot: Revenue vs. Gross Margin

import { useProfitabilityMatrixReport } from '../../../../hooks/useApi';
import { useState } from 'react';
import { DashboardDateRange } from '../../../../components/shared/DashboardDateRange';
import { SectionHeader, Card, Button } from '../../../../components/ui/index';
import { Download } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

import { formatMoney } from '../../../../utils/formatMoney';
import { downloadCsv } from '../../../../utils/exportCsv';

const fmt = (n) => formatMoney(n, 0);

const AVG_REVENUE = 20000;
const AVG_MARGIN = 57;

const getQuadrant = (revenue, margin) => {
  const highRev = revenue >= AVG_REVENUE;
  const highMar = margin >= AVG_MARGIN;
  if (highRev && highMar) return { label: 'Stars', color: 'var(--color-success)', desc: 'Protect these' };
  if (!highRev && highMar) return { label: 'Question Marks', color: 'var(--color-info)', desc: 'Promote these' };
  if (highRev && !highMar) return { label: 'Cash Cows', color: 'var(--color-warning)', desc: 'Optimize costs' };
  return { label: 'Dogs', color: 'var(--color-error)', desc: 'Review or remove' };
};

const CustomDot = ({ cx, cy, payload }) => {
  const q = getQuadrant(payload.revenue, payload.margin);
  return (
  <g>
  <circle cx={cx} cy={cy} r={6} fill={q.color} opacity={0.8} />
  </g>
  );
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  const q = getQuadrant(d.revenue, d.margin);
  return (
  <div className="px-3 py-2.5 rounded-xl shadow-xl text-sm" style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)' }}>
  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{d.name}</p>
  <p style={{ color: 'var(--text-muted)' }}>Revenue: {fmt(d.revenue)}</p>
  <p style={{ color: 'var(--text-muted)' }}>Margin: {d.margin.toFixed(1)}%</p>
  <p className="font-semibold mt-1" style={{ color: q.color }}>{q.label}  {q.desc}</p>
  </div>
  );
};

const toISO = (d) => (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10);

export const ProfitabilityMatrixReport = () => {
  const [dateRange, setDateRange] = useState({ start: new Date(new Date().getFullYear(), new Date().getMonth(), 1), end: new Date() });
  const { data: apiData, isLoading } = useProfitabilityMatrixReport({ from: toISO(dateRange.start), to: toISO(dateRange.end) });
  const matrixData = Array.isArray(apiData) ? apiData : (apiData?.items ?? []);
  const quadrantGroups = {
  stars: matrixData.filter((p) => p.revenue >= AVG_REVENUE && p.margin >= AVG_MARGIN),
  questionMarks: matrixData.filter((p) => p.revenue < AVG_REVENUE && p.margin >= AVG_MARGIN),
  cashCows: matrixData.filter((p) => p.revenue >= AVG_REVENUE && p.margin < AVG_MARGIN),
  dogs: matrixData.filter((p) => p.revenue < AVG_REVENUE && p.margin < AVG_MARGIN),
  };

  const exportReport = () => {
  downloadCsv(
  `profitability-matrix-${new Date().toISOString().slice(0, 10)}.csv`,
  ['Product', 'Revenue', 'Margin %', 'Quadrant'],
  matrixData.map((p) => [p.name, p.revenue, p.margin, getQuadrant(p.revenue, p.margin).label]),
  );
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Profitability Matrix"
  subtitle="Revenue contribution vs. gross margin for every product"
  actions={<Button variant="outline" size="sm" leftIcon={<Download size={13} />} onClick={exportReport}>Export</Button>}
  />

  <DashboardDateRange onChange={(range) => setDateRange(range)} />

  <Card>
  <h3 className="font-bold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>Product Scatter Plot</h3>
  <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>X-axis: Revenue  ·  Y-axis: Gross Margin %</p>
  <ResponsiveContainer width="100%" height={300}>
  <ScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
  <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
  <XAxis
  type="number" dataKey="revenue" name="Revenue"
  tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false}
  tickFormatter={(v) => `Php ${(v / 1000).toFixed(0)}k`}
  />
  <YAxis
  type="number" dataKey="margin" name="Margin %"
  tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false}
  tickFormatter={(v) => `${v}%`}
  />
  <Tooltip content={<CustomTooltip />} />
  <ReferenceLine x={AVG_REVENUE} stroke="var(--surface-overlay)" strokeDasharray="4 4" />
  <ReferenceLine y={AVG_MARGIN} stroke="var(--surface-overlay)" strokeDasharray="4 4" />
  <Scatter data={matrixData} shape={<CustomDot />} />
  </ScatterChart>
  </ResponsiveContainer>

  {/* Quadrant legend */}
  <div className="grid grid-cols-2 gap-3 mt-4">
  {[
  { label: 'Stars', color: 'var(--color-success)', desc: 'High revenue, high margin  Protect these' },
  { label: 'Question Marks', color: 'var(--color-info)', desc: 'Low revenue, high margin  Promote these' },
  { label: 'Cash Cows', color: 'var(--color-warning)', desc: 'High revenue, low margin  Optimize costs' },
  { label: 'Dogs', color: 'var(--color-error)', desc: 'Low revenue, low margin  Review or remove' },
  ].map(({ label, color, desc }) => (
  <div key={label} className="flex items-start gap-2.5 p-2 rounded-lg" style={{ background: 'var(--surface-raised)' }}>
  <div className="w-3 h-3 rounded-full mt-0.5 flex-shrink-0" style={{ background: color }} />
  <div>
  <p className="font-bold text-xs" style={{ color }}>{label}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</p>
  </div>
  </div>
  ))}
  </div>
  </Card>

  {/* Quadrant Product Lists */}
  <div className="grid lg:grid-cols-2 gap-4">
  {[
  { key: 'stars', label: 'Stars', color: 'var(--color-success)', products: quadrantGroups.stars },
  { key: 'cashCows', label: 'Cash Cows', color: 'var(--color-warning)', products: quadrantGroups.cashCows },
  { key: 'questionMarks', label: 'Question Marks', color: 'var(--color-info)', products: quadrantGroups.questionMarks },
  { key: 'dogs', label: 'Dogs', color: 'var(--color-error)', products: quadrantGroups.dogs },
  ].map(({ key, label, color, products }) => (
  <Card key={key}>
  <p className="font-bold text-sm mb-3" style={{ color }}>{label}</p>
  {products.length === 0
  ? <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No products in this quadrant.</p>
  : (
  <div className="space-y-1.5">
  {products.map((p) => (
  <div key={p.name} className="flex justify-between text-sm">
  <span style={{ color: 'var(--text-primary)' }}>{p.name}</span>
  <span style={{ color: 'var(--text-muted)' }}>{p.margin.toFixed(0)}%  ·  {fmt(p.revenue)}</span>
  </div>
  ))}
  </div>
  )
  }
  </Card>
  ))}
  </div>
  </div>
  );
};
