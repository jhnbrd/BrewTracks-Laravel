// ─── Money formatting (Philippine Peso) ───────────────────────────────────
// UI and PDF exports use "Php" prefix for consistent rendering in @react-pdf.

const numberOpts = (decimals = 2) => ({
	minimumFractionDigits: decimals,
	maximumFractionDigits: decimals,
});

/** Format amount as "Php 1,234.56" */
export const formatMoney = (n, decimals = 2) =>
	`Php ${Number(n ?? 0).toLocaleString('en-PH', numberOpts(decimals))}`;

/** Compact chart axis: "Php 12k" */
export const formatMoneyCompact = (n) => {
	const v = Number(n ?? 0);
	if (v >= 1_000_000) return `Php ${(v / 1_000_000).toFixed(1)}M`;
	if (v >= 1_000) return `Php ${(v / 1_000).toFixed(0)}k`;
	return formatMoney(v, 0);
};

/** Alias for PDF templates */
export const formatMoneyPdf = formatMoney;
