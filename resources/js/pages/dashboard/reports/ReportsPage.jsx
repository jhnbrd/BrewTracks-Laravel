// ─── Reports Page V2 ──────────────────────────────────────────────────────
// 6 complete report types with charts and export.

import { useState } from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { SalesReportPDF, PayrollReportPDF } from '../../../utils/pdfTemplates';
import { useSalesReport, useCogsReport, usePayrollReport, useBestSellersReport, useSlowMoversReport, usePaymentBreakdownReport, useBranchPerformanceReport } from '../../../hooks/useApi';
import { toPaymentPieData } from '../../../utils/paymentBreakdown';
import { useAlertStore } from '../../../store/useAlertStore';
import { SectionHeader, Button, Card, StatCard, TabBar } from '../../../components/ui/index';
import { FileSpreadsheet, FileText, DollarSign, TrendingUp, Package, Clock, GitBranch, Receipt, BarChart2, TrendingDown, Users, Activity, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, AreaChart, Area,
} from 'recharts';
import { clsx } from 'clsx';
import { formatMoney, formatMoneyCompact } from '../../../utils/formatMoney';
import { downloadCsv } from '../../../utils/exportCsv';

// ─── Chart helpers ─────────────────────────────────────────────────────────
const ChartSkeleton = ({ height = 220 }) => (
    <div className="animate-pulse rounded-xl" style={{ height, background: 'var(--surface-overlay)' }} />
);

const EmptyChart = ({ height = 180, message = 'No data for this period.' }) => (
    <div className="flex items-center justify-center rounded-xl" style={{ height, background: 'var(--surface-raised)' }}>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{message}</p>
    </div>
);

const REPORT_TYPES = [
    { id: 'eod', label: 'End of Day Summary', icon: Clock, short: 'EOD' },
    { id: 'cogs', label: 'COGS & Profitability', icon: DollarSign, short: 'COGS' },
    { id: 'matrix', label: 'Fast vs. Slow Items', icon: TrendingUp, short: 'Matrix' },
    { id: 'payroll', label: 'Payroll & Labor Cost', icon: Receipt, short: 'Payroll' },
    { id: 'branch', label: 'Branch Performance', icon: GitBranch, short: 'Branch' },
    { id: 'tax', label: 'Tax & Accounting Export', icon: FileSpreadsheet, short: 'Tax' },
];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="px-3 py-2 rounded-xl border text-sm shadow-xl"
            style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)', color: 'var(--text-primary)' }}>
            <p style={{ color: 'var(--text-muted)' }} className="text-xs">{label}</p>
            {payload.map((p) => (
                <p key={p.dataKey} style={{ color: p.color }} className="font-bold">
                    {p.name}: {typeof p.value === 'number' && p.name !== 'orders' ? formatMoney(p.value, 0) : p.value}
                </p>
            ))}
        </div>
    );
};

export const ReportsPage = () => {
    const [active, setActive] = useState('eod');
    const { success } = useAlertStore();
    const navigate = useNavigate();

    const { data: salesData,         isLoading: salesLoading   } = useSalesReport();
    const { data: cogsData,          isLoading: cogsLoading    } = useCogsReport();
    const { data: payrollReportData, isLoading: payrollLoading } = usePayrollReport();
    const { data: bestSellersRaw,    isLoading: bestLoading    } = useBestSellersReport();
    const { data: slowMoversRaw,     isLoading: slowLoading    } = useSlowMoversReport();
    const { data: paymentRaw,        isLoading: paymentLoading } = usePaymentBreakdownReport();
    const { data: branchRaw,         isLoading: branchLoading  } = useBranchPerformanceReport();
    const paymentPie = toPaymentPieData(paymentRaw);

    const branchData = (Array.isArray(branchRaw) ? branchRaw : []).map((b) => ({
        branch: b.branchName ?? 'Unassigned',
        revenue: b.revenue ?? 0,
        orders: b.orderCount ?? 0,
        avg: b.avgOrderValue ?? 0,
    }));

    // ── Sales / COGS derived ──────────────────────────────────────────────
    const dailySales = (salesData?.dailySales ?? []).map((d) => ({
        date:    (d.date ?? '').slice(5, 10),
        revenue: d.totalRevenue ?? 0,
        orders:  d.orderCount   ?? 0,
    }));
    const totalRev       = salesData?.totalRevenue    ?? 0;
    const totalOrd       = salesData?.totalOrders     ?? 0;
    const totalCogs      = cogsData?.totalCogs        ?? 0;
    const grossProfit    = cogsData?.grossProfit      ?? (totalRev - totalCogs);
    const grossMarginPct = cogsData?.grossMarginPercent ?? (totalRev > 0 ? ((totalRev - totalCogs) / totalRev) * 100 : 0);

    // ── Matrix derived ────────────────────────────────────────────────────
    const fastMovers = (Array.isArray(bestSellersRaw) ? bestSellersRaw : (bestSellersRaw?.items ?? [])).map((p) => ({
        product: p.productName ?? '',
        sales:   p.unitsSold   ?? 0,
        revenue: p.revenue     ?? 0,
    }));
    const fastMax = Math.max(...fastMovers.map((p) => p.sales), 1);

    const slowMovers = (Array.isArray(slowMoversRaw) ? slowMoversRaw : (slowMoversRaw?.items ?? [])).map((p) => ({
        product:  p.productName       ?? '',
        sales:    p.unitsSold         ?? 0,
        daysSince: p.daysSinceLastSale ?? 0,
    }));
    const slowMax = Math.max(...slowMovers.map((p) => p.sales), 1);

    // ── Payroll derived ───────────────────────────────────────────────────
    const payrollRows    = Array.isArray(payrollReportData) ? payrollReportData : (payrollReportData?.items ?? []);
    const payrollTotal   = payrollRows.reduce((s, r) => s + (r.totalNet         ?? 0), 0);
    const grossTotal     = payrollRows.reduce((s, r) => s + (r.totalGross       ?? 0), 0);
    const deducTotal     = payrollRows.reduce((s, r) => s + (r.totalDeductions  ?? 0), 0);
    const latestEmpCount = payrollRows[payrollRows.length - 1]?.employeeCount ?? 0;

    // ── Tax derived (computed live from sales + cogs) ─────────────────────
    const taxRows = [
        { description: 'Gross Revenue (30 days)', amount: formatMoney(totalRev) },
        { description: 'VAT Output (12%)', amount: formatMoney(totalRev * 0.12) },
        { description: 'Cost of Goods Sold', amount: formatMoney(totalCogs) },
        { description: 'Gross Profit', amount: formatMoney(grossProfit) },
        { description: 'Gross Margin', amount: `${grossMarginPct.toFixed(1)}%` },
        ...(payrollTotal > 0 ? [{ description: 'Total Labor Cost', amount: formatMoney(payrollTotal) }] : []),
    ];

    const exportBirCsv = () => {
        const lines = [
            'Description,Amount',
            ...taxRows.map((r) => `"${r.description.replace(/"/g, '""')}","${String(r.amount).replace(/"/g, '""')}"`),
        ];
        const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `brewtracks-bir-summary-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        success('Export', 'BIR summary CSV downloaded.');
    };

    const exportSalesCsv = () => {
        downloadCsv(
            `brewtracks-sales-${new Date().toISOString().slice(0, 10)}.csv`,
            ['Date', 'Revenue', 'Orders'],
            dailySales.map((d) => [d.date, d.revenue, d.orders]),
        );
        success('Export', 'Sales CSV downloaded.');
    };

    return (
        <div className="space-y-5 page-enter">
            <SectionHeader
                title="Reports"
                subtitle="Analytics, exports, and financial reporting"
                actions={
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" leftIcon={<FileSpreadsheet size={14} />} onClick={exportSalesCsv}>
                            Export CSV
                        </Button>
                        <PDFDownloadLink
                            document={<SalesReportPDF salesData={salesData} cogsData={cogsData} dailySales={dailySales} taxRows={taxRows} />}
                            fileName={`brewtracks-sales-report-${new Date().toISOString().slice(0,10)}.pdf`}
                        >
                            {({ loading }) => (
                                <Button variant="ghost" size="sm" leftIcon={<FileText size={13} />} disabled={loading}>
                                    {loading ? 'Building PDF…' : 'Export PDF'}
                                </Button>
                            )}
                        </PDFDownloadLink>
                    </div>
                }
            />

            {/* Report Type Tabs */}
            <TabBar
                tabs={REPORT_TYPES}
                active={active}
                onChange={setActive}
                mobileDropdown
            />

            {/* ── EOD Summary ─────────────────────────────────────────────── */}
            {active === 'eod' && (
                <div className="space-y-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <StatCard label="Total Revenue"   value={salesLoading ? '…' : formatMoney(totalRev, 0)} icon={<DollarSign size={20} />} color="primary" />
                        <StatCard label="Total Orders"    value={salesLoading ? '…' : totalOrd} icon={<Receipt size={20} />} color="info" />
                        <StatCard label="Avg Order Value" value={salesLoading ? '…' : formatMoney(salesData?.avgOrderValue ?? 0, 0)} icon={<TrendingUp size={20} />} color="success" />
                        <StatCard label="Gross Profit"    value={cogsLoading  ? '…' : formatMoney(grossProfit, 0)} icon={<DollarSign size={20} />} color="success" />
                    </div>

                    <div className="grid lg:grid-cols-3 gap-5">
                        <Card className="lg:col-span-2">
                            <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Daily Revenue (Last 30 Days)</h3>
                            {salesLoading ? <ChartSkeleton height={220} /> : dailySales.length === 0 ? <EmptyChart height={220} /> : (
                                <ResponsiveContainer width="100%" height={220}>
                                    <AreaChart data={dailySales}>
                                        <defs>
                                            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-overlay)" />
                                        <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoneyCompact(v)} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="var(--color-primary)" strokeWidth={2} fill="url(#revGrad)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </Card>
                        <Card>
                            <h3 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Payment Methods</h3>
                            <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                                {paymentPie.length ? 'Live breakdown from completed orders' : 'No payment data for this period'}
                            </p>
                            {paymentLoading ? (
                                <ChartSkeleton height={160} />
                            ) : paymentPie.length === 0 ? (
                                <EmptyChart height={160} message="No orders recorded for this period." />
                            ) : (
                            <>
                            <ResponsiveContainer width="100%" height={160}>
                                <PieChart>
                                    <Pie data={paymentPie} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                                        {paymentPie.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip formatter={(v) => `${v}%`} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="space-y-1.5">
                                {paymentPie.map((p) => (
                                    <div key={p.name} className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
                                            <span style={{ color: 'var(--text-secondary)' }}>{p.name}</span>
                                        </div>
                                        <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{p.value}%</span>
                                    </div>
                                ))}
                            </div>
                            </>
                            )}
                        </Card>
                    </div>
                </div>
            )}

            {/* ── COGS & Profitability ─────────────────────────────────────── */}
            {active === 'cogs' && (
                <div className="space-y-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <StatCard label="Gross Revenue" value={cogsLoading ? '…' : formatMoney(cogsData?.totalRevenue ?? 0, 0)} icon={<DollarSign size={20} />} color="primary" />
                        <StatCard label="Total COGS"    value={cogsLoading ? '…' : formatMoney(totalCogs, 0)} icon={<Package size={20} />} color="warning" />
                        <StatCard label="Gross Profit"  value={cogsLoading ? '…' : formatMoney(grossProfit, 0)} icon={<TrendingUp size={20} />} color="success" />
                        <StatCard label="Gross Margin"  value={cogsLoading ? '…' : `${grossMarginPct.toFixed(1)}%`} icon={<TrendingUp size={20} />} color="success" />
                    </div>
                    <Card>
                        <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Daily Revenue (Last 30 Days)</h3>
                        {salesLoading ? <ChartSkeleton height={260} /> : dailySales.length === 0 ? <EmptyChart height={260} /> : (
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={dailySales}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-overlay)" />
                                    <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoneyCompact(v)} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
                                    <Bar dataKey="revenue" name="Revenue" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                        <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                            Per-day COGS breakdown is a planned Ledger feature — summary totals shown in stat cards above.
                        </p>
                    </Card>
                </div>
            )}

            {/* ── Fast vs. Slow Matrix ─────────────────────────────────────── */}
            {active === 'matrix' && (
                <div className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                        <Card>
                            <h3 className="font-bold mb-3 text-emerald-400">🚀 Best Sellers</h3>
                            {bestLoading ? <ChartSkeleton height={160} /> : fastMovers.length === 0 ? (
                                <EmptyChart height={120} message="No best-seller data yet." />
                            ) : (
                                <div className="space-y-2.5">
                                    {[...fastMovers].sort((a, b) => b.sales - a.sales).map((p) => (
                                        <div key={p.product} className="flex items-center gap-3">
                                            <div className="flex-1">
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{p.product}</span>
                                                    <span style={{ color: 'var(--text-muted)' }}>{p.sales} sold</span>
                                                </div>
                                                <div className="progress-bar-track">
                                                    <div className="progress-bar-fill progress-success" style={{ width: `${(p.sales / fastMax) * 100}%` }} />
                                                </div>
                                            </div>
                                            <span className="text-xs font-bold text-emerald-400 w-20 text-right">{formatMoney(p.revenue, 0)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                        <Card>
                            <h3 className="font-bold mb-3 text-amber-400">🐌 Slow Movers</h3>
                            {slowLoading ? <ChartSkeleton height={160} /> : slowMovers.length === 0 ? (
                                <EmptyChart height={120} message="No slow movers — all items moving!" />
                            ) : (
                                <div className="space-y-2.5">
                                    {slowMovers.map((p) => (
                                        <div key={p.product} className="flex items-center gap-3">
                                            <div className="flex-1">
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{p.product}</span>
                                                    <span style={{ color: 'var(--text-muted)' }}>{p.daysSince}d since sale</span>
                                                </div>
                                                <div className="progress-bar-track">
                                                    <div className="progress-bar-fill progress-warning" style={{ width: `${(p.sales / slowMax) * 100}%` }} />
                                                </div>
                                            </div>
                                            <span className="text-xs font-bold text-amber-400 w-10 text-right">{p.sales}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <p className="text-xs mt-4 p-2 rounded-lg" style={{ background: 'rgba(245,158,11,0.1)', color: '#fbbf24' }}>
                                💡 Consider promotional bundles for slow items to reduce waste.
                            </p>
                        </Card>
                    </div>
                </div>
            )}

            {/* ── Payroll & Labor ──────────────────────────────────────────── */}
            {active === 'payroll' && (
                <div className="space-y-5">
                    <div className="flex justify-end">
                        <PDFDownloadLink
                            document={<PayrollReportPDF payrollRows={payrollRows} grossTotal={grossTotal} deducTotal={deducTotal} payrollTotal={payrollTotal} latestEmpCount={latestEmpCount} />}
                            fileName={`brewtracks-payroll-report-${new Date().toISOString().slice(0,10)}.pdf`}
                        >
                            {({ loading }) => (
                                <Button variant="outline" size="sm" leftIcon={<FileText size={13} />} disabled={loading || payrollLoading}>
                                    {loading ? 'Building…' : 'Download Payroll PDF'}
                                </Button>
                            )}
                        </PDFDownloadLink>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <StatCard label="Total Net Pay"    value={payrollLoading ? '…' : formatMoney(payrollTotal, 0)} icon={<DollarSign size={20} />} color="primary" />
                        <StatCard label="Active Employees" value={payrollLoading ? '…' : latestEmpCount} icon={<Receipt size={20} />} color="info" />
                        <StatCard label="Total Deductions" value={payrollLoading ? '…' : formatMoney(deducTotal, 0)} icon={<TrendingDown size={20} />} color="warning" />
                    </div>
                    {payrollLoading ? (
                        <ChartSkeleton height={180} />
                    ) : payrollRows.length === 0 ? (
                        <Card><EmptyChart height={120} message="No payroll runs found for this period." /></Card>
                    ) : (
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Payroll Period</th>
                                        <th className="text-right">Employees</th>
                                        <th className="text-right">Gross Pay</th>
                                        <th className="text-right">Deductions</th>
                                        <th className="text-right">Net Pay</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payrollRows.map((row, i) => (
                                        <tr key={i}>
                                            <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{row.period}</td>
                                            <td className="text-right text-sm" style={{ color: 'var(--text-secondary)' }}>{row.employeeCount}</td>
                                            <td className="text-right text-sm" style={{ color: 'var(--text-secondary)' }}>{formatMoney(row.totalGross ?? 0, 0)}</td>
                                            <td className="text-right text-sm text-red-400">-{formatMoney(row.totalDeductions ?? 0, 0)}</td>
                                            <td className="text-right font-black" style={{ color: 'var(--color-primary)' }}>{formatMoney(row.totalNet ?? 0, 0)}</td>
                                        </tr>
                                    ))}
                                    <tr style={{ borderTop: `2px solid var(--surface-border)` }}>
                                        <td className="font-black" style={{ color: 'var(--text-primary)' }}>TOTAL</td>
                                        <td className="text-right font-bold" style={{ color: 'var(--text-primary)' }}>{latestEmpCount}</td>
                                        <td className="text-right font-bold" style={{ color: 'var(--text-primary)' }}>{formatMoney(grossTotal, 0)}</td>
                                        <td className="text-right font-bold text-red-400">-{formatMoney(deducTotal, 0)}</td>
                                        <td className="text-right font-black" style={{ color: 'var(--color-primary)' }}>{formatMoney(payrollTotal, 0)}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* ── Branch Comparison ─────────────────────────────────────────── */}
            {active === 'branch' && (
                <div className="space-y-5">
                    <Card>
                        <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Branch Revenue Comparison</h3>
                        {branchLoading ? <ChartSkeleton height={240} /> : branchData.length === 0 ? (
                            <EmptyChart height={240} message="No branch sales in this period." />
                        ) : (
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart data={branchData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-overlay)" />
                                <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoneyCompact(v)} />
                                <YAxis type="category" dataKey="branch" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="revenue" name="Revenue" fill="var(--color-primary)" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                        )}
                    </Card>
                    <div className="grid sm:grid-cols-3 gap-4">
                        {branchData.map((b) => (
                            <Card key={b.branch}>
                                <p className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>{b.branch}</p>
                                <div className="mt-3 space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span style={{ color: 'var(--text-muted)' }}>Revenue</span>
                                        <span className="font-bold" style={{ color: 'var(--color-primary)' }}>{formatMoney(b.revenue, 0)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span style={{ color: 'var(--text-muted)' }}>Orders</span>
                                        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{b.orders}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span style={{ color: 'var(--text-muted)' }}>Avg Order</span>
                                        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatMoney(b.avg, 0)}</span>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Tax Export ─────────────────────────────────────────────────── */}
            {active === 'tax' && (
                <div className="space-y-4">
                    <Card>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>
                                Tax & Accounting Summary — {(salesLoading || cogsLoading) ? 'Loading…' : 'Last 30 Days'}
                            </h3>
                            <div className="flex gap-2">
                                <Button variant="brand" size="sm" leftIcon={<FileSpreadsheet size={13} />} onClick={exportBirCsv} disabled={salesLoading || cogsLoading}>
                                    BIR Export (CSV)
                                </Button>
                                <PDFDownloadLink
                                    document={<SalesReportPDF salesData={salesData} cogsData={cogsData} dailySales={dailySales} taxRows={taxRows} />}
                                    fileName={`brewtracks-tax-report-${new Date().toISOString().slice(0,10)}.pdf`}
                                >
                                    {({ loading }) => (
                                        <Button variant="outline" size="sm" leftIcon={<FileText size={13} />} disabled={loading}>
                                            {loading ? 'Building…' : 'PDF'}
                                        </Button>
                                    )}
                                </PDFDownloadLink>
                            </div>
                        </div>
                        {(salesLoading || cogsLoading) ? <ChartSkeleton height={160} /> : (
                            <div className="space-y-2">
                                {taxRows.map(({ description, amount }) => (
                                    <div key={description} className="flex justify-between items-center py-3 border-b" style={{ borderColor: 'var(--surface-border-soft)' }}>
                                        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{description}</span>
                                        <span className="text-sm font-black" style={{ color: 'var(--text-primary)' }}>{amount}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="mt-4 p-3 rounded-xl border" style={{ background: 'rgba(34,197,94,0.05)', borderColor: 'rgba(34,197,94,0.2)' }}>
                            <p className="text-xs text-emerald-400 font-bold flex items-center gap-1.5"><i className="fa-solid fa-chart-column" aria-hidden /> BIR Compliance Note</p>
                            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                                This summary is formatted for BIR Form 2551Q (VAT Return). Always verify with your CPA before filing.
                            </p>
                        </div>
                    </Card>
                </div>
            )}

            {/* ── Business Analytics Section ─────────────────────────────── */}
            <div className="mt-2">
                <h2 className="font-black text-base mb-4" style={{ color: 'var(--text-primary)' }}>Business Analytics</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[
                        { to: '/app/reports/analytics/best-sellers', label: 'Best Sellers', icon: TrendingUp, desc: 'Top products by revenue & quantity' },
                        { to: '/app/reports/analytics/slow-movers', label: 'Slow Movers', icon: TrendingDown, desc: 'Low-velocity items to review' },
                        { to: '/app/reports/analytics/association', label: 'Association Analysis', icon: Activity, desc: 'What products sell together' },
                        { to: '/app/reports/analytics/profitability', label: 'Profitability Matrix', icon: BarChart2, desc: 'Revenue vs margin per product' },
                        { to: '/app/reports/analytics/traffic', label: 'Traffic Patterns', icon: Users, desc: 'Hourly & daily customer volume' },
                        { to: '/app/reports/analytics/turnover', label: 'Inventory Turnover', icon: Layers, desc: 'How fast ingredients are consumed' },
                        { to: '/app/reports/analytics/overhead', label: 'Overhead Analysis', icon: Receipt, desc: 'Monthly operating expense trends' },
                    ].map(({ to, label, icon: Icon, desc }) => (
                        <button
                            key={to}
                            onClick={() => navigate(to)}
                            className="text-left p-4 rounded-xl border transition-all hover:opacity-80"
                            style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}
                        >
                            <div className="flex items-center gap-2.5 mb-2">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--color-primary)', opacity: 0.85 }}>
                                    <Icon size={15} className="text-white" />
                                </div>
                                <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{label}</p>
                            </div>
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
