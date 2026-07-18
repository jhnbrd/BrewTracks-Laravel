/** Download rows as a CSV file in the browser. */
export function downloadCsv(filename, headers, rows) {
	const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
	const lines = [
		headers.map(escape).join(','),
		...rows.map((row) => row.map(escape).join(',')),
	];
	const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}

/** Download arbitrary JSON as a file. */
export function downloadJson(filename, data) {
	const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
