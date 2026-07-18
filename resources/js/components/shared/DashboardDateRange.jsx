// ─── Dashboard Date Range Selector ────────────────────────────────────────
// Place at the top of every role dashboard.

import { useState } from 'react';
import { subDays, subMonths, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { clsx } from 'clsx';

const PRESETS = [
    { label: 'Today', fn: () => ({ start: new Date(), end: new Date() }) },
    { label: 'Yesterday', fn: () => { const d = subDays(new Date(), 1); return { start: d, end: d }; } },
    { label: 'This Week', fn: () => ({ start: startOfWeek(new Date()), end: endOfWeek(new Date()) }) },
    { label: 'Last Week', fn: () => { const s = startOfWeek(subDays(new Date(), 7)); return { start: s, end: endOfWeek(s) }; } },
    { label: 'This Month', fn: () => ({ start: startOfMonth(new Date()), end: endOfMonth(new Date()) }) },
    { label: 'Last Month', fn: () => { const d = subMonths(new Date(), 1); return { start: startOfMonth(d), end: endOfMonth(d) }; } },
];

export const DashboardDateRange = ({ onChange }) => {
    const [selectedIdx, setSelectedIdx] = useState(4); // This Month default
    const [compareEnabled, setCompareEnabled] = useState(false);
    const [showCustom, setShowCustom] = useState(false);
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');
    const [open, setOpen] = useState(false);

    const pick = (idx) => {
        setSelectedIdx(idx);
        setShowCustom(false);
        const range = PRESETS[idx].fn();
        onChange?.({ ...range, label: PRESETS[idx].label }, compareEnabled);
    };

    const toggleCompare = () => {
        const next = !compareEnabled;
        setCompareEnabled(next);
        if (selectedIdx >= 0) {
            const range = PRESETS[selectedIdx].fn();
            onChange?.({ ...range, label: PRESETS[selectedIdx].label }, next);
        }
    };

    const applyCustom = () => {
        if (customStart && customEnd) {
            setSelectedIdx(-1);
            const range = { start: new Date(customStart), end: new Date(customEnd), label: 'Custom Range' };
            onChange?.(range, compareEnabled);
        }
    };

    const activeLabel = selectedIdx >= 0 ? PRESETS[selectedIdx].label : (customStart && customEnd ? `${customStart} → ${customEnd}` : 'Custom Range');

    return (
        <div
            className="rounded-xl border"
            style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}
        >
            {/* Always-visible header row */}
            <div className="flex items-center gap-2 px-4 py-2.5">
                <Calendar size={14} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0" />
                <span className="text-xs font-semibold flex-1" style={{ color: 'var(--text-primary)' }}>
                    {activeLabel}
                </span>
                {compareEnabled && (
                    <span className="text-xs px-2 py-0.5 rounded-md font-medium"
                        style={{ background: 'color-mix(in srgb, var(--color-primary) 12%, transparent)', color: 'var(--color-primary)' }}>
                        Comparing
                    </span>
                )}
                <button
                    onClick={() => setOpen(v => !v)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all"
                    style={{ color: 'var(--text-muted)', background: 'var(--surface-overlay)' }}
                >
                    {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    <span className="hidden sm:inline">{open ? 'Close' : 'Change'}</span>
                </button>
            </div>

            {/* Collapsible body */}
            {open && (
                <div className="border-t px-4 py-3 flex flex-wrap gap-2 items-center"
                    style={{ borderColor: 'var(--surface-border)' }}>
                    <div className="flex flex-wrap gap-1">
                        {PRESETS.map((p, i) => (
                            <button
                                key={p.label}
                                onClick={() => pick(i)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                                style={{
                                    background: selectedIdx === i ? 'var(--color-primary)' : 'transparent',
                                    color: selectedIdx === i ? '#fff' : 'var(--text-muted)',
                                }}
                            >
                                {p.label}
                            </button>
                        ))}
                        <button
                            onClick={() => { setShowCustom(!showCustom); setSelectedIdx(-1); }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                            style={{
                                background: selectedIdx === -1 ? 'var(--color-primary)' : 'transparent',
                                color: selectedIdx === -1 ? '#fff' : 'var(--text-muted)',
                            }}
                        >
                            Custom
                        </button>
                    </div>

                    {showCustom && (
                        <div className="flex items-center gap-2 flex-wrap">
                            <input
                                type="date" value={customStart}
                                onChange={(e) => setCustomStart(e.target.value)}
                                className="input-base text-xs py-1.5 px-2 w-36"
                            />
                            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>to</span>
                            <input
                                type="date" value={customEnd}
                                onChange={(e) => setCustomEnd(e.target.value)}
                                className="input-base text-xs py-1.5 px-2 w-36"
                            />
                            <button
                                onClick={applyCustom}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                                style={{ background: 'var(--color-primary)' }}
                            >
                                Apply
                            </button>
                        </div>
                    )}

                    <div className="ml-auto flex items-center gap-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <div
                                onClick={toggleCompare}
                                className="w-9 h-5 rounded-full relative cursor-pointer transition-colors"
                                style={{ background: compareEnabled ? 'var(--color-primary)' : 'var(--surface-overlay)' }}
                            >
                                <div
                                    className={clsx(
                                        'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform',
                                        compareEnabled ? 'translate-x-4' : 'translate-x-0.5'
                                    )}
                                />
                            </div>
                            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                                Compare with previous period
                            </span>
                        </label>
                    </div>
                </div>
            )}
        </div>
    );
};
