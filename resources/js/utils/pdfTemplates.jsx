// ─── PDF Templates ────────────────────────────────────────────────────────
// Reusable react-pdf document components for BrewTracks reports.
// Usage: <PDFDownloadLink document={<SalesReportPDF ... />} fileName="report.pdf">

import {
    Document, Page, Text, View, StyleSheet,
} from '@react-pdf/renderer';
import { formatMoneyPdf } from './formatMoney';

// ── Shared styles ─────────────────────────────────────────────────────────
const BRAND = '#d97706';
const TEXT_PRIMARY = '#1a1a1a';
const TEXT_MUTED = '#6b7280';
const BORDER = '#e5e7eb';
const ROW_ALT = '#f9fafb';

const base = StyleSheet.create({
    page: {
        fontFamily: 'Helvetica',
        fontSize: 9,
        color: TEXT_PRIMARY,
        paddingTop: 36,
        paddingBottom: 48,
        paddingHorizontal: 40,
        backgroundColor: '#ffffff',
    },
    // Header
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, paddingBottom: 12, borderBottomWidth: 2, borderBottomColor: BRAND },
    headerLeft: { gap: 2 },
    logo: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: BRAND },
    headerSub: { fontSize: 8, color: TEXT_MUTED },
    headerRight: { alignItems: 'flex-end', gap: 2 },
    headerTitle: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: TEXT_PRIMARY },
    headerMeta: { fontSize: 7.5, color: TEXT_MUTED },
    // Section
    sectionTitle: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', color: BRAND, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6, marginTop: 14 },
    // Stat grid
    statRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
    statBox: { flex: 1, borderWidth: 1, borderColor: BORDER, borderRadius: 6, padding: 8 },
    statLabel: { fontSize: 7, color: TEXT_MUTED, marginBottom: 3 },
    statValue: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: BRAND },
    // Table
    tableHeader: { flexDirection: 'row', backgroundColor: BRAND, paddingVertical: 5, paddingHorizontal: 6, borderRadius: 4 },
    tableHeaderCell: { fontFamily: 'Helvetica-Bold', fontSize: 7.5, color: '#ffffff' },
    tableRow: { flexDirection: 'row', paddingVertical: 5, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: BORDER },
    tableRowAlt: { backgroundColor: ROW_ALT },
    tableCell: { fontSize: 8, color: TEXT_PRIMARY },
    tableCellMuted: { fontSize: 8, color: TEXT_MUTED },
    tableCellBold: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: TEXT_PRIMARY },
    tableCellBrand: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: BRAND },
    tableCellRed: { fontSize: 8, color: '#ef4444' },
    tableTotalRow: { flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 6, backgroundColor: '#fef3c7', borderTopWidth: 2, borderTopColor: BRAND },
    // Footer
    footer: { position: 'absolute', bottom: 24, left: 40, right: 40, flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: BORDER, paddingTop: 6 },
    footerText: { fontSize: 7, color: TEXT_MUTED },
    // Misc
    divider: { borderBottomWidth: 1, borderBottomColor: BORDER, marginVertical: 10 },
    note: { fontSize: 7.5, color: TEXT_MUTED, fontStyle: 'italic', marginTop: 8 },
    signatureLine: { marginTop: 40, flexDirection: 'row', justifyContent: 'space-between' },
    signatureBox: { alignItems: 'center', width: 160 },
    signatureLineItem: { borderTopWidth: 1, borderTopColor: TEXT_PRIMARY, width: '100%', alignItems: 'center', paddingTop: 4 },
    signatureLabel: { fontSize: 8, color: TEXT_MUTED },
});

const fmt = (n) => formatMoneyPdf(n);
const fmtNum = (n) => Number(n ?? 0).toLocaleString('en-PH');
const today = () => new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });

// ─────────────────────────────────────────────────────────────────────────────
// 1. SALES / EOD REPORT PDF
// ─────────────────────────────────────────────────────────────────────────────
export const SalesReportPDF = ({ businessName = 'BrewTracks Cafe', salesData, cogsData, dailySales = [], taxRows = [] }) => {
    const totalRev = salesData?.totalRevenue ?? 0;
    const totalOrd = salesData?.totalOrders ?? 0;
    const avgOrd = salesData?.avgOrderValue ?? 0;
    const totalCogs = cogsData?.totalCogs ?? 0;
    const grossProfit = cogsData?.grossProfit ?? (totalRev - totalCogs);
    const grossMargin = cogsData?.grossMarginPercent ?? (totalRev > 0 ? ((totalRev - totalCogs) / totalRev) * 100 : 0);

    return (
        <Document>
            <Page size="A4" style={base.page}>
                {/* Header */}
                <View style={base.header}>
                    <View style={base.headerLeft}>
                        <Text style={base.logo}>BrewTracks</Text>
                        <Text style={base.headerSub}>{businessName}</Text>
                    </View>
                    <View style={base.headerRight}>
                        <Text style={base.headerTitle}>Sales & Revenue Report</Text>
                        <Text style={base.headerMeta}>Period: Last 30 Days</Text>
                        <Text style={base.headerMeta}>Generated: {today()}</Text>
                    </View>
                </View>

                {/* KPI Stats */}
                <Text style={base.sectionTitle}>Summary</Text>
                <View style={base.statRow}>
                    <View style={base.statBox}>
                        <Text style={base.statLabel}>Total Revenue</Text>
                        <Text style={base.statValue}>{fmt(totalRev)}</Text>
                    </View>
                    <View style={base.statBox}>
                        <Text style={base.statLabel}>Total Orders</Text>
                        <Text style={base.statValue}>{fmtNum(totalOrd)}</Text>
                    </View>
                    <View style={base.statBox}>
                        <Text style={base.statLabel}>Avg Order Value</Text>
                        <Text style={base.statValue}>{fmt(avgOrd)}</Text>
                    </View>
                    <View style={base.statBox}>
                        <Text style={base.statLabel}>Gross Profit</Text>
                        <Text style={[base.statValue, { color: '#16a34a' }]}>{fmt(grossProfit)}</Text>
                    </View>
                </View>

                {/* COGS Summary */}
                <Text style={base.sectionTitle}>Cost & Profitability</Text>
                <View style={base.statRow}>
                    <View style={base.statBox}>
                        <Text style={base.statLabel}>Cost of Goods Sold</Text>
                        <Text style={[base.statValue, { color: '#d97706', fontSize: 11 }]}>{fmt(totalCogs)}</Text>
                    </View>
                    <View style={base.statBox}>
                        <Text style={base.statLabel}>Gross Margin</Text>
                        <Text style={[base.statValue, { color: '#16a34a', fontSize: 11 }]}>{grossMargin.toFixed(1)}%</Text>
                    </View>
                    <View style={[base.statBox, { flex: 2 }]}>
                        <Text style={base.statLabel}>VAT Output (12%)</Text>
                        <Text style={[base.statValue, { fontSize: 11, color: TEXT_PRIMARY }]}>{fmt(totalRev * 0.12)}</Text>
                    </View>
                </View>

                {/* Daily sales table */}
                {dailySales.length > 0 && (
                    <>
                        <Text style={base.sectionTitle}>Daily Revenue Breakdown</Text>
                        <View style={base.tableHeader}>
                            <Text style={[base.tableHeaderCell, { flex: 2 }]}>Date</Text>
                            <Text style={[base.tableHeaderCell, { flex: 2, textAlign: 'right' }]}>Revenue</Text>
                            <Text style={[base.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Orders</Text>
                            <Text style={[base.tableHeaderCell, { flex: 2, textAlign: 'right' }]}>Avg Order</Text>
                        </View>
                        {dailySales.slice(-30).map((d, i) => (
                            <View key={i} style={[base.tableRow, i % 2 === 1 ? base.tableRowAlt : {}]}>
                                <Text style={[base.tableCell, { flex: 2 }]}>{d.date}</Text>
                                <Text style={[base.tableCellBold, { flex: 2, textAlign: 'right' }]}>{fmt(d.revenue)}</Text>
                                <Text style={[base.tableCellMuted, { flex: 1, textAlign: 'right' }]}>{fmtNum(d.orders)}</Text>
                                <Text style={[base.tableCellMuted, { flex: 2, textAlign: 'right' }]}>{d.orders > 0 ? fmt(d.revenue / d.orders) : '—'}</Text>
                            </View>
                        ))}
                        <View style={base.tableTotalRow}>
                            <Text style={[base.tableCellBold, { flex: 2 }]}>TOTAL</Text>
                            <Text style={[base.tableCellBrand, { flex: 2, textAlign: 'right' }]}>{fmt(totalRev)}</Text>
                            <Text style={[base.tableCellBold, { flex: 1, textAlign: 'right' }]}>{fmtNum(totalOrd)}</Text>
                            <Text style={[base.tableCellMuted, { flex: 2, textAlign: 'right' }]}>{totalOrd > 0 ? fmt(totalRev / totalOrd) : '—'}</Text>
                        </View>
                    </>
                )}

                {/* Tax & BIR */}
                {taxRows.length > 0 && (
                    <>
                        <Text style={base.sectionTitle}>Tax & Accounting Summary (BIR Reference)</Text>
                        {taxRows.map(({ description, amount }, i) => (
                            <View key={i} style={[base.tableRow, i % 2 === 1 ? base.tableRowAlt : {}]}>
                                <Text style={[base.tableCell, { flex: 3 }]}>{description}</Text>
                                <Text style={[base.tableCellBold, { flex: 1, textAlign: 'right' }]}>{amount}</Text>
                            </View>
                        ))}
                        <Text style={base.note}>For BIR Form 2551Q reference only. Verify with your CPA before filing.</Text>
                    </>
                )}

                {/* Signature lines */}
                <View style={base.signatureLine}>
                    <View style={base.signatureBox}>
                        <View style={base.signatureLineItem}><Text style={base.signatureLabel}>Prepared by</Text></View>
                    </View>
                    <View style={base.signatureBox}>
                        <View style={base.signatureLineItem}><Text style={base.signatureLabel}>Reviewed by</Text></View>
                    </View>
                    <View style={base.signatureBox}>
                        <View style={base.signatureLineItem}><Text style={base.signatureLabel}>Approved by</Text></View>
                    </View>
                </View>

                {/* Footer */}
                <View style={base.footer} fixed>
                    <Text style={base.footerText}>BrewTracks · {businessName} · Confidential</Text>
                    <Text style={base.footerText} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
                </View>
            </Page>
        </Document>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. PAYROLL SUMMARY REPORT PDF
// ─────────────────────────────────────────────────────────────────────────────
export const PayrollReportPDF = ({ businessName = 'BrewTracks Cafe', payrollRows = [], grossTotal, deducTotal, payrollTotal, latestEmpCount }) => (
    <Document>
        <Page size="A4" style={base.page}>
            <View style={base.header}>
                <View style={base.headerLeft}>
                    <Text style={base.logo}>BrewTracks</Text>
                    <Text style={base.headerSub}>{businessName}</Text>
                </View>
                <View style={base.headerRight}>
                    <Text style={base.headerTitle}>Payroll Summary Report</Text>
                    <Text style={base.headerMeta}>Generated: {today()}</Text>
                </View>
            </View>

            <Text style={base.sectionTitle}>Payroll Summary</Text>
            <View style={base.statRow}>
                <View style={base.statBox}>
                    <Text style={base.statLabel}>Total Net Pay</Text>
                    <Text style={base.statValue}>{fmt(payrollTotal)}</Text>
                </View>
                <View style={base.statBox}>
                    <Text style={base.statLabel}>Total Gross Pay</Text>
                    <Text style={[base.statValue, { fontSize: 11, color: TEXT_PRIMARY }]}>{fmt(grossTotal)}</Text>
                </View>
                <View style={base.statBox}>
                    <Text style={base.statLabel}>Total Deductions</Text>
                    <Text style={[base.statValue, { fontSize: 11, color: '#ef4444' }]}>{fmt(deducTotal)}</Text>
                </View>
                <View style={base.statBox}>
                    <Text style={base.statLabel}>Active Employees</Text>
                    <Text style={[base.statValue, { fontSize: 11, color: TEXT_PRIMARY }]}>{latestEmpCount}</Text>
                </View>
            </View>

            <Text style={base.sectionTitle}>Payroll Runs</Text>
            <View style={base.tableHeader}>
                <Text style={[base.tableHeaderCell, { flex: 3 }]}>Pay Period</Text>
                <Text style={[base.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Employees</Text>
                <Text style={[base.tableHeaderCell, { flex: 2, textAlign: 'right' }]}>Gross</Text>
                <Text style={[base.tableHeaderCell, { flex: 2, textAlign: 'right' }]}>Deductions</Text>
                <Text style={[base.tableHeaderCell, { flex: 2, textAlign: 'right' }]}>Net Pay</Text>
            </View>
            {payrollRows.map((row, i) => (
                <View key={i} style={[base.tableRow, i % 2 === 1 ? base.tableRowAlt : {}]}>
                    <Text style={[base.tableCellBold, { flex: 3 }]}>{row.period}</Text>
                    <Text style={[base.tableCellMuted, { flex: 1, textAlign: 'right' }]}>{row.employeeCount}</Text>
                    <Text style={[base.tableCell, { flex: 2, textAlign: 'right' }]}>{fmt(row.totalGross)}</Text>
                    <Text style={[base.tableCellRed, { flex: 2, textAlign: 'right' }]}>-{fmt(row.totalDeductions)}</Text>
                    <Text style={[base.tableCellBrand, { flex: 2, textAlign: 'right' }]}>{fmt(row.totalNet)}</Text>
                </View>
            ))}
            <View style={base.tableTotalRow}>
                <Text style={[base.tableCellBold, { flex: 3 }]}>TOTAL</Text>
                <Text style={[base.tableCellBold, { flex: 1, textAlign: 'right' }]}>{latestEmpCount}</Text>
                <Text style={[base.tableCellBold, { flex: 2, textAlign: 'right' }]}>{fmt(grossTotal)}</Text>
                <Text style={[base.tableCellRed, { flex: 2, textAlign: 'right' }]}>-{fmt(deducTotal)}</Text>
                <Text style={[base.tableCellBrand, { flex: 2, textAlign: 'right' }]}>{fmt(payrollTotal)}</Text>
            </View>

            <View style={base.signatureLine}>
                <View style={base.signatureBox}>
                    <View style={base.signatureLineItem}><Text style={base.signatureLabel}>Prepared by (HR)</Text></View>
                </View>
                <View style={base.signatureBox}>
                    <View style={base.signatureLineItem}><Text style={base.signatureLabel}>Verified by (Finance)</Text></View>
                </View>
                <View style={base.signatureBox}>
                    <View style={base.signatureLineItem}><Text style={base.signatureLabel}>Approved by (Owner)</Text></View>
                </View>
            </View>

            <View style={base.footer} fixed>
                <Text style={base.footerText}>BrewTracks · {businessName} · Payroll — Confidential</Text>
                <Text style={base.footerText} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
            </View>
        </Page>
    </Document>
);

// ─────────────────────────────────────────────────────────────────────────────
// 3. ORDER RECEIPT PDF
// ─────────────────────────────────────────────────────────────────────────────
export const ReceiptPDF = ({ businessName = 'BrewTracks Cafe', orderId, items = [], subtotal, tax, total, paymentMethod, cashAmount, change, cashierName, orderDate }) => (
    <Document>
        <Page size={[226, 'auto']} style={{ fontFamily: 'Helvetica', fontSize: 8, color: TEXT_PRIMARY, padding: 16, backgroundColor: '#ffffff' }}>
            {/* Header */}
            <View style={{ alignItems: 'center', marginBottom: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: BORDER }}>
                <Text style={{ fontSize: 14, fontFamily: 'Helvetica-Bold', color: BRAND, marginBottom: 2 }}>BrewTracks</Text>
                <Text style={{ fontSize: 9, fontFamily: 'Helvetica-Bold', color: TEXT_PRIMARY, marginBottom: 2 }}>{businessName}</Text>
                <Text style={{ fontSize: 7, color: TEXT_MUTED }}>{orderDate ?? today()}</Text>
                <Text style={{ fontSize: 7, color: TEXT_MUTED }}>Order: {orderId}</Text>
            </View>

            {/* Items */}
            {items.map((item, i) => (
                <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 }}>
                    <View style={{ flex: 3 }}>
                        <Text style={{ fontSize: 8, color: TEXT_PRIMARY }}>{item.name}</Text>
                        <Text style={{ fontSize: 7, color: TEXT_MUTED }}>  x{item.quantity} @ {formatMoneyPdf(item.price ?? 0)}</Text>
                    </View>
                    <Text style={{ fontSize: 8, fontFamily: 'Helvetica-Bold', color: TEXT_PRIMARY }}>{formatMoneyPdf((item.price ?? 0) * (item.quantity ?? 1))}</Text>
                </View>
            ))}

            {/* Totals */}
            <View style={{ marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: BORDER }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
                    <Text style={{ color: TEXT_MUTED }}>Subtotal</Text>
                    <Text style={{ color: TEXT_MUTED }}>{formatMoneyPdf(subtotal ?? 0)}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
                    <Text style={{ color: TEXT_MUTED }}>VAT 12% (incl.)</Text>
                    <Text style={{ color: TEXT_MUTED }}>{formatMoneyPdf(tax ?? 0)}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 4, borderTopWidth: 1, borderTopColor: BORDER, marginBottom: 4 }}>
                    <Text style={{ fontSize: 10, fontFamily: 'Helvetica-Bold', color: TEXT_PRIMARY }}>TOTAL</Text>
                    <Text style={{ fontSize: 10, fontFamily: 'Helvetica-Bold', color: BRAND }}>{formatMoneyPdf(total ?? 0)}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
                    <Text style={{ color: TEXT_MUTED }}>Payment ({(paymentMethod ?? 'Cash').toUpperCase()})</Text>
                    <Text style={{ color: TEXT_MUTED }}>{formatMoneyPdf(cashAmount ?? total ?? 0)}</Text>
                </View>
                {change != null && change > 0 && (
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ color: '#16a34a', fontFamily: 'Helvetica-Bold' }}>Change</Text>
                        <Text style={{ color: '#16a34a', fontFamily: 'Helvetica-Bold' }}>{formatMoneyPdf(change)}</Text>
                    </View>
                )}
            </View>

            {/* Footer */}
            <View style={{ marginTop: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: BORDER, alignItems: 'center' }}>
                {cashierName && <Text style={{ fontSize: 7, color: TEXT_MUTED }}>Cashier: {cashierName}</Text>}
                <Text style={{ fontSize: 7, color: TEXT_MUTED, marginTop: 4 }}>Thank you for visiting! ☕</Text>
                <Text style={{ fontSize: 7, color: TEXT_MUTED }}>This is your official receipt.</Text>
            </View>
        </Page>
    </Document>
);

// ─────────────────────────────────────────────────────────────────────────────
// 4. INDIVIDUAL PAYSLIP PDF
// ─────────────────────────────────────────────────────────────────────────────
export const PayslipPDF = ({ businessName = 'BrewTracks Cafe', employee, period, gross, deductions }) => (
    <Document>
        <Page size="A5" style={{ ...base.page, paddingHorizontal: 30 }}>
            <View style={base.header}>
                <View style={base.headerLeft}>
                    <Text style={base.logo}>BrewTracks</Text>
                    <Text style={base.headerSub}>{businessName}</Text>
                </View>
                <View style={base.headerRight}>
                    <Text style={[base.headerTitle, { fontSize: 11 }]}>PAYSLIP</Text>
                    <Text style={base.headerMeta}>{period}</Text>
                    <Text style={base.headerMeta}>Generated: {today()}</Text>
                </View>
            </View>

            {/* Employee info */}
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                <View style={[base.statBox, { flex: 2 }]}>
                    <Text style={base.statLabel}>Employee</Text>
                    <Text style={{ fontSize: 10, fontFamily: 'Helvetica-Bold', color: TEXT_PRIMARY, marginTop: 2 }}>
                        {employee?.fullName ?? `${employee?.firstName ?? ''} ${employee?.lastName ?? ''}`.trim()}
                    </Text>
                </View>
                <View style={[base.statBox, { flex: 1 }]}>
                    <Text style={base.statLabel}>Role</Text>
                    <Text style={{ fontSize: 9, color: TEXT_PRIMARY, marginTop: 2 }}>{employee?.roleName ?? '—'}</Text>
                </View>
            </View>

            {/* Earnings */}
            <Text style={base.sectionTitle}>Earnings</Text>
            <View style={base.tableRow}>
                <Text style={[base.tableCell, { flex: 3 }]}>
                    {employee?.payType === 'hourly'
                        ? `${employee?.hoursThisPeriod ?? 0} hrs × ${formatMoneyPdf(employee?.hourlyRate ?? 0)}/hr`
                        : 'Monthly Salary'}
                </Text>
                <Text style={[base.tableCellBold, { flex: 1, textAlign: 'right' }]}>{fmt(gross)}</Text>
            </View>

            {/* Deductions */}
            <Text style={base.sectionTitle}>Deductions</Text>
            {[
                { label: 'SSS Contribution', value: deductions.sss },
                { label: 'PhilHealth', value: deductions.philHealth },
                { label: 'Pag-IBIG', value: deductions.pagibig },
                { label: 'Withholding Tax', value: deductions.withholdingTax },
            ].map(({ label, value }, i) => (
                <View key={i} style={[base.tableRow, i % 2 === 1 ? base.tableRowAlt : {}]}>
                    <Text style={[base.tableCell, { flex: 3 }]}>{label}</Text>
                    <Text style={[base.tableCellRed, { flex: 1, textAlign: 'right' }]}>-{fmt(value)}</Text>
                </View>
            ))}
            <View style={base.tableRow}>
                <Text style={[base.tableCellBold, { flex: 3 }]}>Total Deductions</Text>
                <Text style={[base.tableCellRed, { flex: 1, textAlign: 'right', fontFamily: 'Helvetica-Bold' }]}>-{fmt(deductions.total)}</Text>
            </View>

            {/* Net pay */}
            <View style={{ marginTop: 10, padding: 10, backgroundColor: '#fef3c7', borderRadius: 6, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: BRAND }}>
                <Text style={{ fontSize: 11, fontFamily: 'Helvetica-Bold', color: TEXT_PRIMARY }}>NET PAY</Text>
                <Text style={{ fontSize: 15, fontFamily: 'Helvetica-Bold', color: BRAND }}>{fmt(deductions.net)}</Text>
            </View>

            <Text style={base.note}>This payslip is system-generated by BrewTracks. No signature required.</Text>

            <View style={base.footer} fixed>
                <Text style={base.footerText}>BrewTracks · {businessName} · Payslip — Confidential</Text>
                <Text style={base.footerText}>{period}</Text>
            </View>
        </Page>
    </Document>
);
