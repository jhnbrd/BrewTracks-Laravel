// ─── StatusText Component ──────────────────────────────────────────────────
// ALWAYS use this for status indicators. Never use badge containers for status.

const STATUS_COLORS = {
    // Positive states
    active: 'text-success',
    completed: 'text-success',
    paid: 'text-success',
    approved: 'text-success',
    verified: 'text-success',
    claimed: 'text-success',
    received: 'text-success',
    healthy: 'text-success',
    profitable: 'text-success',
    success: 'text-success',
    released: 'text-success',
    present: 'text-success',
    online: 'text-success',
    // Warning states
    pending: 'text-warning',
    draft: 'text-warning',
    submitted: 'text-warning',
    for_review: 'text-warning',
    computing: 'text-warning',
    partial: 'text-warning',
    expiring_soon: 'text-warning',
    unverified: 'text-warning',
    moderate: 'text-warning',
    low_margin: 'text-warning',
    pending_approval: 'text-warning',
    on_hold: 'text-warning',
    late: 'text-warning',
    // Error states
    cancelled: 'text-error',
    voided: 'text-error',
    failed: 'text-error',
    expired: 'text-error',
    suspended: 'text-error',
    rejected: 'text-error',
    depleted: 'text-error',
    loss: 'text-error',
    at_a_loss: 'text-error',
    overdue: 'text-error',
    absent: 'text-error',
    // Info states
    processing: 'text-info',
    preparing: 'text-info',
    sent: 'text-info',
    approved_info: 'text-info',
};

export const StatusText = ({ status, className = '' }) => {
    const normalized = (status ?? '').toLowerCase().replace(/[\s-]+/g, '_');
    const colorClass = STATUS_COLORS[normalized];

    if (!colorClass) {
        return (
            <span
                className={`font-medium capitalize ${className}`}
                style={{ color: 'var(--text-muted)' }}
            >
                {(status ?? '').replace(/_/g, ' ')}
            </span>
        );
    }

    return (
        <span className={`${colorClass} font-medium capitalize ${className}`}>
            {(status ?? '').replace(/_/g, ' ')}
        </span>
    );
};
