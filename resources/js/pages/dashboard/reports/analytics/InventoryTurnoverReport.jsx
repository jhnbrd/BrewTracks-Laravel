// ─── Inventory Turnover Report ────────────────────────────────────────────

import { useInventoryTurnoverReport } from '../../../../hooks/useApi';
import { DashboardDateRange } from '../../../../components/shared/DashboardDateRange';
import { SectionHeader, Card, Button } from '../../../../components/ui/index';
import { Download, AlertTriangle, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

import { formatMoney } from '../../../../utils/formatMoney';
import { downloadCsv } from '../../../../utils/exportCsv';

const fmt = (n) => formatMoney(n, 0);

const getTurnoverStatus = (rate) => {
    if (rate >= 8) return { label: 'Excellent', color: 'var(--color-success)' };
    if (rate >= 5) return { label: 'Good', color: 'var(--color-info)' };
    if (rate >= 3) return { label: 'Fair', color: 'var(--color-warning)' };
    return { label: 'Slow', color: 'var(--color-error)' };
};

const toISO = (d) => (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10);

export const InventoryTurnoverReport = () => {
    const [dateRange, setDateRange] = useState({ start: new Date(new Date().getFullYear(), new Date().getMonth(), 1), end: new Date() });
    const { data: apiData } = useInventoryTurnoverReport({ from: toISO(dateRange.start), to: toISO(dateRange.end) });
    const sorted = [...(Array.isArray(apiData) ? apiData : (apiData?.items ?? []))].sort((a, b) => b.turnoverRate - a.turnoverRate);

    const exportReport = () => {
        downloadCsv(
            `inventory-turnover-${new Date().toISOString().slice(0, 10)}.csv`,
            ['Ingredient', 'Turnover Rate', 'Avg Stock', 'Usage', 'Status'],
            sorted.map((r) => [
                r.name,
                r.turnoverRate,
                r.avgStock ?? '',
                r.usage ?? r.totalUsage ?? '',
                getTurnoverStatus(r.turnoverRate).label,
            ]),
        );
    };

    return (
        <div className="space-y-5 page-enter">
            <SectionHeader
                title="Inventory Turnover Report"
                subtitle="How quickly each ingredient is consumed relative to average stock"
                actions={<Button variant="outline" size="sm" leftIcon={<Download size={13} />} onClick={exportReport}>Export</Button>}
            />

            <DashboardDateRange onChange={(range) => setDateRange(range)} />

            <Card>
                <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Turnover Rate by Ingredient</h3>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={sorted} layout="vertical" margin={{ top: 0, right: 30, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" horizontal={false} />
                        <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}x`} />
                        <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} width={110} />
                        <Tooltip
                            contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 8 }}
                            formatter={(v) => [`${v.toFixed(1)}x`, 'Turnover Rate']}
                        />
                        <Bar dataKey="turnoverRate" radius={[0, 3, 3, 0]}>
                            {sorted.map((entry) => {
                                const s = getTurnoverStatus(entry.turnoverRate);
                                return <Cell key={entry.name} fill={s.color} />;
                            })}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </Card>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Ingredient</th>
                            <th className="hidden md:table-cell">Category</th>
                            <th>Turnover Rate</th>
                            <th>Days on Hand</th>
                            <th className="hidden lg:table-cell">COGS</th>
                            <th>Rating</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((item) => {
                            const s = getTurnoverStatus(item.turnoverRate);
                            return (
                                <tr key={item.name}>
                                    <td className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{item.name}</td>
                                    <td className="text-xs hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>{item.category}</td>
                                    <td className="font-bold text-sm" style={{ color: s.color }}>{item.turnoverRate.toFixed(1)}x</td>
                                    <td className="text-sm" style={{ color: 'var(--text-primary)' }}>{item.daysOnHand}d</td>
                                    <td className="text-sm hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>{fmt(item.cogs)}</td>
                                    <td>
                                        <span className="font-semibold text-xs" style={{ color: s.color }}>{s.label}</span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-wrap gap-4">
                {[
                    { label: 'Excellent (8x+)', color: 'var(--color-success)' },
                    { label: 'Good (5–8x)', color: 'var(--color-info)' },
                    { label: 'Fair (3–5x)', color: 'var(--color-warning)' },
                    { label: 'Slow (<3x)', color: 'var(--color-error)' },
                ].map(({ label, color }) => (
                    <div key={label} className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
