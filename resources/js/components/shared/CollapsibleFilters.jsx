import { useState } from 'react';
import { SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Wraps any filter content in a collapsible panel with a toggle button.
 * The toggle button can optionally sit inline with an adjacent element (e.g. a search bar)
 * via the `inline` prop — pass a `leading` node (e.g. the search input) to keep it visible
 * even when the panel is collapsed.
 *
 * Usage:
 *   <CollapsibleFilters label="Filters" leading={<SearchBar />}>
 *     <StatusPills />
 *     <DateRangePicker />
 *   </CollapsibleFilters>
 */
export const CollapsibleFilters = ({
    children,
    label = 'Filters',
    leading = null,       // always-visible content placed left of the toggle button
    defaultOpen = false,
    className = '',
}) => {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div className={`space-y-3 ${className}`}>
            {/* Toggle row */}
            <div className="flex items-center gap-2 flex-wrap">
                {leading && <div className="flex-1 min-w-0">{leading}</div>}

                <button
                    onClick={() => setOpen(o => !o)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all flex-shrink-0"
                    style={{
                        background: open
                            ? 'color-mix(in srgb, var(--color-primary) 12%, transparent)'
                            : 'var(--surface-raised)',
                        border: `1px solid ${open ? 'var(--color-primary)' : 'var(--surface-border)'}`,
                        color: open ? 'var(--color-primary)' : 'var(--text-secondary)',
                    }}
                    aria-expanded={open}
                    aria-label={`${open ? 'Hide' : 'Show'} ${label}`}
                >
                    <SlidersHorizontal size={14} />
                    <span className="hidden sm:inline">{label}</span>
                    {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
            </div>

            {/* Collapsible panel */}
            {open && (
                <div className="rounded-xl p-3 space-y-3 transition-all"
                    style={{
                        background: 'var(--surface-raised)',
                        border: '1px solid var(--surface-border)',
                    }}>
                    {children}
                </div>
            )}
        </div>
    );
};
