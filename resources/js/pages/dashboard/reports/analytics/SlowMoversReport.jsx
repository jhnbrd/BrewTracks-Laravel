// ─── Slow Movers Report ───────────────────────────────────────────────────

import { useSlowMoversReport } from '../../../../hooks/useApi';
import { useState } from 'react';
import { DashboardDateRange } from '../../../../components/shared/DashboardDateRange';
import { SectionHeader, Card, Button } from '../../../../components/ui/index';
import { TrendingDown, Minus, AlertTriangle, Download } from 'lucide-react';

import { formatMoney } from '../../../../utils/formatMoney';
import { downloadCsv } from '../../../../utils/exportCsv';

const fmt = (n) => formatMoney(n, 0);
const toISO = (d) => (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10);

export const SlowMoversReport = () => {
    const [dateRange, setDateRange] = useState({ start: new Date(new Date().getFullYear(), new Date().getMonth(), 1), end: new Date() });
    const { data: rawData } = useSlowMoversReport({ from: toISO(dateRange.start), to: toISO(dateRange.end) });
    const mockSlowMovers = (rawData?.items ?? rawData ?? []).map(p => ({
        name: p.productName ?? p.name, category: p.category ?? '',
        qtySold: p.quantitySold ?? p.qtySold ?? 0, revenue: p.totalRevenue ?? p.revenue ?? 0,
        avgStock: p.avgStock ?? 0,         daysNoSale: p.daysNoSale ?? 0, recommendation: p.recommendation ?? 'Review',
    }));

    const exportReport = () => {
        downloadCsv(
            `slow-movers-${new Date().toISOString().slice(0, 10)}.csv`,
            ['Product', 'Category', 'Qty Sold', 'Revenue', 'Avg Stock', 'Days No Sale', 'Recommendation'],
            mockSlowMovers.map((p) => [p.name, p.category, p.qtySold, p.revenue, p.avgStock, p.daysNoSale, p.recommendation]),
        );
    };

    return (
        <div className="space-y-5 page-enter">
            <SectionHeader
                title="Slow Movers Report"
                subtitle="Products with low sales velocity that may need attention"
                actions={<Button variant="outline" size="sm" leftIcon={<Download size={13} />} onClick={exportReport}>Export</Button>}
            />

            <DashboardDateRange onChange={(range) => setDateRange(range)} />

            <div className="flex items-start gap-3 px-4 py-3 rounded-xl border"
                style={{ background: 'rgba(245,158,11,0.08)', borderColor: 'rgba(245,158,11,0.25)' }}>
                <AlertTriangle size={16} className="text-warning mt-0.5 flex-shrink-0" />
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Products listed here have sold below the expected threshold for the period. Consider promotions, pricing review, or removing from menu.
                </p>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Qty Sold</th>
                            <th>Revenue</th>
                            <th className="hidden md:table-cell">Margin %</th>
                            <th>Days No Sale</th>
                            <th>Trend</th>
                            <th className="hidden lg:table-cell">Recommendation</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mockSlowMovers.map((p) => (
                            <tr key={p.id}>
                                <td className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{p.name}</td>
                                <td className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.category}</td>
                                <td className="font-medium text-warning">{p.qtySold}</td>
                                <td className="text-sm" style={{ color: 'var(--text-primary)' }}>{fmt(p.revenue)}</td>
                                <td className="text-sm text-success hidden md:table-cell">{(p.margin ?? 0).toFixed(1)}%</td>
                                <td>
                                    <span className={p.daysNoSale >= 7 ? 'text-error font-semibold' : 'text-warning font-medium'} style={{ fontSize: 13 }}>
                                        {p.daysNoSale}d
                                    </span>
                                </td>
                                <td>
                                    {p.trend === 'declining'
                                        ? <div className="flex items-center gap-1 text-error" style={{ fontSize: 12 }}><TrendingDown size={12} /><span className="font-medium">Declining</span></div>
                                        : <div className="flex items-center gap-1" style={{ fontSize: 12, color: 'var(--text-muted)' }}><Minus size={12} /><span className="font-medium">Stable</span></div>
                                    }
                                </td>
                                <td className="text-xs hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>
                                    {p.daysNoSale >= 7 ? 'Consider removing or bundling' : 'Run a targeted promotion'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
