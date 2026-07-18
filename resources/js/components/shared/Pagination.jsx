// ─── Shared Pagination Hook + Component ───────────────────────────────────
// usePagination(items, defaultPageSize) → { page, setPage, pageSize,
//   setPageSize, totalPages, paged, total }
// <Pagination> renders row count select + page number buttons.

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Hook that slices an array into pages.
 * safePage clamps automatically so the UI is always valid.
 */
export const usePagination = (items, defaultPageSize = 10) => {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(defaultPageSize);

    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    const paged = items.slice(start, start + pageSize);

    const changePage = (p) => setPage(Math.max(1, Math.min(p, totalPages)));
    const changePageSize = (s) => { setPageSize(Number(s)); setPage(1); };

    return {
        page: safePage,
        setPage: changePage,
        pageSize,
        setPageSize: changePageSize,
        totalPages,
        paged,
        total: items.length,
    };
};

/** Generate page number array with ellipsis markers. */
const getPageNumbers = (page, totalPages) => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = [];
    pages.push(1);
    if (page > 3) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
        pages.push(i);
    }
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export const Pagination = ({ page, setPage, pageSize, setPageSize, total, totalPages }) => {
    const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const endItem = Math.min(page * pageSize, total);
    const pageNumbers = getPageNumbers(page, totalPages);

    return (
        <div
            className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t"
            style={{ borderColor: 'var(--surface-border)' }}
        >
            {/* Left: rows-per-page + range label */}
            <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>Rows per page:</span>
                <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="px-2 py-1 rounded-lg text-xs outline-none cursor-pointer"
                    style={{
                        background: 'var(--surface-raised)',
                        border: '1px solid var(--surface-border)',
                        color: 'var(--text-primary)',
                    }}
                >
                    {PAGE_SIZE_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
                <span>{startItem}–{endItem} of {total}</span>
            </div>

            {/* Right: prev + page numbers + next */}
            <div className="flex items-center gap-1">
                <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="p-1.5 rounded-lg transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
                    style={{ color: 'var(--text-muted)', background: 'var(--surface-raised)' }}
                    aria-label="Previous page"
                >
                    <ChevronLeft size={14} />
                </button>

                {pageNumbers.map((p, i) =>
                    p === '...'
                        ? (
                            <span
                                key={`ellipsis-${i}`}
                                className="px-1.5 text-xs select-none"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                …
                            </span>
                        )
                        : (
                            <button
                                key={p}
                                onClick={() => setPage(p)}
                                className="w-7 h-7 rounded-lg text-xs font-semibold transition-all"
                                style={{
                                    background: page === p ? 'var(--color-primary)' : 'var(--surface-raised)',
                                    color: page === p ? '#fff' : 'var(--text-muted)',
                                }}
                                aria-current={page === p ? 'page' : undefined}
                            >
                                {p}
                            </button>
                        )
                )}

                <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
                    className="p-1.5 rounded-lg transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
                    style={{ color: 'var(--text-muted)', background: 'var(--surface-raised)' }}
                    aria-label="Next page"
                >
                    <ChevronRight size={14} />
                </button>
            </div>
        </div>
    );
};
