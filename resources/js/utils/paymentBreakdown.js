// ─── Payment breakdown chart helpers ──────────────────────────────────────

export const PAYMENT_METHOD_COLORS = {
	Cash: '#c45d1a',
	GCash: '#3b82f6',
	Maya: '#22c55e',
	Card: '#a855f7',
	GiftCert: '#64748b',
	Mixed: '#8b5cf6',
};

const DEFAULT_COLOR = '#94a3b8';

/** Map API payment-breakdown rows to Recharts pie data */
export const toPaymentPieData = (apiRows = []) =>
	(Array.isArray(apiRows) ? apiRows : []).map((row) => ({
		name: row.method ?? row.Method ?? 'Unknown',
		value: Number(row.percentOfRevenue ?? row.PercentOfRevenue ?? 0),
		amount: Number(row.totalAmount ?? row.TotalAmount ?? 0),
		orders: Number(row.orderCount ?? row.OrderCount ?? 0),
		color:
			PAYMENT_METHOD_COLORS[row.method ?? row.Method] ?? DEFAULT_COLOR,
	}));
