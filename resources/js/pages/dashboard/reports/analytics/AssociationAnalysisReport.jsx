// ─── Association Analysis Report ──────────────────────────────────────────
// Market basket analysis — what products sell well together.

import { useAssociationAnalysisReport } from '../../../../hooks/useApi';
import { useState } from 'react';
import { DashboardDateRange } from '../../../../components/shared/DashboardDateRange';
import { SectionHeader, Card, Button } from '../../../../components/ui/index';
import { Lightbulb, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { downloadCsv } from '../../../../utils/exportCsv';

const toISO = (d) => (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10);

export const AssociationAnalysisReport = () => {
    const [dateRange, setDateRange] = useState({ start: new Date(new Date().getFullYear() - 0, new Date().getMonth() - 2, 1), end: new Date() });
    const { data: apiData } = useAssociationAnalysisReport({ from: toISO(dateRange.start), to: toISO(dateRange.end) });
    const sorted = [...(Array.isArray(apiData) ? apiData : (apiData?.items ?? []))].sort((a, b) => b.confidence - a.confidence);
    const chartData = sorted.map((r) => ({
        pair: `${r.antecedent} → ${r.consequent.split(' ')[0]}`,
        confidence: Math.round(r.confidence * 100),
    }));

    const exportReport = () => {
        downloadCsv(
            `association-analysis-${new Date().toISOString().slice(0, 10)}.csv`,
            ['Antecedent', 'Consequent', 'Support', 'Confidence', 'Lift'],
            sorted.map((r) => [r.antecedent, r.consequent, r.support ?? '', r.confidence, r.lift ?? '']),
        );
    };

    return (
        <div className="space-y-5 page-enter">
            <SectionHeader
                title="Association Analysis"
                subtitle="What products sell well together — based on order history"
                actions={<Button variant="outline" size="sm" leftIcon={<Download size={13} />} onClick={exportReport}>Export</Button>}
            />

            <DashboardDateRange onChange={(range) => setDateRange(range)} />

            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Based on completed orders from the selected period ({sorted.length} association rule{sorted.length === 1 ? '' : 's'} found).
            </p>

            <Card>
                <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Top Rules by Confidence</h3>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                        <YAxis type="category" dataKey="pair" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} axisLine={false} tickLine={false} width={120} />
                        <Tooltip
                            contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 8 }}
                            formatter={(v) => [`${v}%`, 'Confidence']}
                        />
                        <Bar dataKey="confidence" name="Confidence" fill="var(--color-info)" radius={[0, 3, 3, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </Card>

            {/* Table */}
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>When customers buy...</th>
                            <th>They also often buy...</th>
                            <th>Confidence</th>
                            <th>Lift</th>
                            <th className="hidden md:table-cell">Transactions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((r) => (
                            <tr key={r.antecedent + '-' + r.consequent}>
                                <td className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{r.antecedent}</td>
                                <td className="font-semibold text-sm" style={{ color: 'var(--color-primary)' }}>{r.consequent}</td>
                                <td>
                                    <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                                        {Math.round(r.confidence * 100)}% of the time
                                    </span>
                                </td>
                                <td>
                                    <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                                        {r.lift.toFixed(1)}x more likely
                                    </span>
                                </td>
                                <td className="text-sm hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>{r.transactions}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Suggestions */}
            <Card>
                <h3 className="font-bold text-sm mb-3" style={{ color: 'var(--text-primary)' }}>Bundle Suggestions</h3>
                <div className="space-y-2.5">
                    {sorted.slice(0, 4).map((r) => (
                        <div key={r.antecedent + '-' + r.consequent} className="flex items-start gap-2.5 py-2 border-b last:border-0"
                            style={{ borderColor: 'var(--surface-border)' }}>
                            <Lightbulb size={14} className="text-warning shrink-0 mt-0.5" />
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                Suggestion: Bundle <strong style={{ color: 'var(--text-primary)' }}>{r.antecedent}</strong> and <strong style={{ color: 'var(--text-primary)' }}>{r.consequent}</strong> as a combo — {Math.round(r.confidence * 100)}% co-purchase confidence.
                            </p>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};
