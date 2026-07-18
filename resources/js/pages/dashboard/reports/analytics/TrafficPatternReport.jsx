// ─── Traffic Pattern Report ───────────────────────────────────────────────
// Hourly customer traffic heatmap by day of week.

import { useTrafficPatternReport } from '../../../../hooks/useApi';
import { DashboardDateRange } from '../../../../components/shared/DashboardDateRange';
import { SectionHeader, Card, Button } from '../../../../components/ui/index';
import { Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { clsx } from 'clsx';
import { downloadCsv } from '../../../../utils/exportCsv';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DAY_LABELS = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
const COLORS = ['var(--color-primary)', 'var(--color-info)', 'var(--color-success)', 'var(--color-warning)', '#a855f7', '#ec4899', '#f97316'];

const toISO = (d) => (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10);

export const TrafficPatternReport = () => {
    const [dateRange, setDateRange] = useState({ start: new Date(new Date().getFullYear(), new Date().getMonth(), 1), end: new Date() });
    const { data: apiData } = useTrafficPatternReport({ from: toISO(dateRange.start), to: toISO(dateRange.end) });
    const trafficData = Array.isArray(apiData) ? apiData : (apiData?.items ?? []);
    const maxTraffic = Math.max(...trafficData.flatMap((h) => DAYS.map((d) => h[d] ?? 0)));

    const getHeat = (val) => {
        const pct = maxTraffic > 0 ? val / maxTraffic : 0;
        if (pct >= 0.8) return 'rgba(var(--color-error-rgb, 239,68,68), 0.85)';
        if (pct >= 0.6) return 'rgba(245,158,11, 0.8)';
        if (pct >= 0.4) return 'rgba(var(--color-primary-rgb, 79,70,229), 0.7)';
        if (pct >= 0.2) return 'rgba(var(--color-primary-rgb, 79,70,229), 0.35)';
        return 'var(--surface-overlay)';
    };

    const exportReport = () => {
        downloadCsv(
            `traffic-pattern-${new Date().toISOString().slice(0, 10)}.csv`,
            ['Hour', ...DAYS.map((d) => DAY_LABELS[d])],
            trafficData.map((row) => [row.hour ?? '', ...DAYS.map((d) => row[d] ?? 0)]),
        );
    };

    return (
        <div className="space-y-5 page-enter">
            <SectionHeader
                title="Traffic Pattern Report"
                subtitle="Hourly customer volume by day of week"
                actions={<Button variant="outline" size="sm" leftIcon={<Download size={13} />} onClick={exportReport}>Export</Button>}
            />

            <DashboardDateRange onChange={(range) => setDateRange(range)} />

            {/* Bar Chart */}
            <Card>
                <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Hourly Traffic by Day</h3>
                <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={trafficData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
                        <XAxis dataKey="hour" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 8 }} />
                        <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-muted)' }} />
                        {DAYS.map((d, i) => (
                            <Bar key={d} dataKey={d} name={DAY_LABELS[d]} stackId="a" fill={COLORS[i]} />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            </Card>

            {/* Heatmap */}
            <Card>
                <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Traffic Heatmap</h3>
                <div className="overflow-x-auto">
                    <table className="text-xs w-full">
                        <thead>
                            <tr>
                                <th className="text-left pr-3 pb-2 font-semibold" style={{ color: 'var(--text-muted)', minWidth: 50 }}>Hour</th>
                                {DAYS.map((d) => (
                                    <th key={d} className="pb-2 font-semibold text-center" style={{ color: 'var(--text-muted)', minWidth: 46 }}>{DAY_LABELS[d]}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {trafficData.map((row) => (
                                <tr key={row.hour}>
                                    <td className="pr-3 py-1 font-semibold" style={{ color: 'var(--text-muted)' }}>{row.hour}</td>
                                    {DAYS.map((d) => (
                                        <td key={d} className="py-0.5 px-1 text-center">
                                            <div
                                                className="rounded-md p-1.5 text-white font-semibold"
                                                style={{ background: getHeat(row[d]), fontSize: 10 }}
                                            >
                                                {row[d]}
                                            </div>
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="flex gap-4 mt-3">
                    {[
                        { label: 'Low', bg: 'var(--surface-overlay)' },
                        { label: 'Medium', bg: 'rgba(79,70,229,0.45)' },
                        { label: 'High', bg: 'rgba(245,158,11,0.8)' },
                        { label: 'Peak', bg: 'rgba(239,68,68,0.85)' },
                    ].map(({ label, bg }) => (
                        <div key={label} className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded" style={{ background: bg }} />
                            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};
