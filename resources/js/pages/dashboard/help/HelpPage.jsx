// ─── Help & Terms Page ────────────────────────────────────────────────────
// Tabs: Terms & Conditions | Module Guide | Quick Reference

import { useState } from 'react';
import { SectionHeader, TabBar, Card } from '../../../components/ui/index';
import {
    FileText, BookOpen, Zap, ShoppingCart, Package, Truck,
    DollarSign, Users, Shield, Archive, BarChart3, Settings,
    ClipboardCheck, CreditCard, GitBranch, AlertTriangle,
    CheckCircle2, Info,
} from 'lucide-react';

// ─── Terms & Conditions content ───────────────────────────────────────────
const TERMS_SECTIONS = [
    {
        title: '1. Acceptance of Terms',
        body: `By accessing and using BrewTracks ("the System"), you agree to be bound by these Terms and Conditions. If you do not agree, you must not use the System. These terms apply to all users including tenant owners, managers, and staff members.`,
    },
    {
        title: '2. User Accounts & Responsibilities',
        body: `Each user is responsible for maintaining the confidentiality of their credentials. You must not share your account or allow unauthorized access. All actions performed under your account are your responsibility. Suspicious activity must be reported to the system administrator immediately.`,
    },
    {
        title: '3. Data Accuracy',
        body: `Users are responsible for ensuring data entered into the System (products, inventory, payroll, orders, etc.) is accurate and up to date. BrewTracks is not liable for business decisions made based on inaccurate data entered by users.`,
    },
    {
        title: '4. Void & Delete Operations',
        body: `All void and soft-delete requests require managerial approval. Once approved, records are soft-deleted and retained in the archive for 90 days before permanent deletion. This period is provided for auditing purposes. Hard-deleted records cannot be recovered.`,
    },
    {
        title: '5. Audit Logging',
        body: `The System maintains a complete audit trail of all security events, CRUD operations, financial transactions, payroll changes, and procurement activities. Audit logs are immutable and may be used for compliance reviews, internal audits, or dispute resolution.`,
    },
    {
        title: '6. Financial Data',
        body: `Payroll runs, ledger entries, and financial reports are generated based on the data you input. BrewTracks does not provide certified accounting or legal advice. All financial outputs should be reviewed by a qualified accountant before submission to regulatory bodies.`,
    },
    {
        title: '7. Data Retention & Privacy',
        body: `Soft-deleted records are retained for 90 days. Standard operational records are retained for the life of the subscription plus 1 year. Audit logs are retained for a minimum of 2 years. Personal data is processed in accordance with applicable privacy laws. Contact your system administrator for data deletion requests.`,
    },
    {
        title: '8. Uptime & Availability',
        body: `BrewTracks targets 99.5% monthly uptime for production deployments. Scheduled maintenance windows will be communicated 24 hours in advance. The system provider is not liable for losses due to force majeure events, third-party service outages, or network failures outside our control.`,
    },
    {
        title: '9. Prohibited Use',
        body: `Users must not: attempt to circumvent security controls; perform brute-force attacks; access other tenants' data; introduce malware; scrape data beyond normal use; or use the system for any illegal activity. Violations will result in immediate account termination and may be reported to authorities.`,
    },
    {
        title: '10. Modifications',
        body: `BrewTracks reserves the right to modify these terms at any time. Users will be notified of material changes. Continued use of the System after notification constitutes acceptance of the updated terms.`,
    },
];

// ─── Module Guide content ─────────────────────────────────────────────────
const MODULES = [
    {
        icon: ShoppingCart,
        color: '#60a5fa',
        name: 'Point of Sale (POS)',
        path: '/app/pos',
        description: 'Manage customer orders in real time. Select products, apply discounts, process payments, and issue receipts.',
        features: [
            'Walk-in and table ordering',
            'Discount code application',
            'Cash, card, and GCash payment types',
            'Real-time kitchen display integration',
            'Order history and reprint',
        ],
        roles: 'All authenticated users',
    },
    {
        icon: ShoppingCart,
        color: '#818cf8',
        name: 'Orders',
        path: '/app/orders',
        description: 'View and manage all submitted orders. Void orders through the approval queue.',
        features: ['Order list with status filters', 'Void request submission', 'Order detail side panel'],
        roles: 'All authenticated users',
    },
    {
        icon: Package,
        color: '#4ade80',
        name: 'Products',
        path: '/app/products',
        description: 'Manage your menu catalog — products, categories, and pricing rules.',
        features: ['Add/edit/archive products', 'Category management', 'Dynamic pricing rules', 'Product images'],
        roles: 'Manager, Tenant Owner',
    },
    {
        icon: Package,
        color: '#fb923c',
        name: 'Inventory',
        path: '/app/inventory',
        description: 'Track ingredients, stock levels, batch expiry, and indirect costs.',
        features: ['Ingredient stock management', 'Batch tracking with expiry', 'Low-stock alerts', 'Indirect cost allocation', 'Auto-deduction on orders'],
        roles: 'Manager, Inventory Manager, Tenant Owner',
    },
    {
        icon: Truck,
        color: '#f59e0b',
        name: 'Procurement',
        path: '/app/procurement',
        description: 'Manage suppliers and purchase orders. Receive deliveries and update stock.',
        features: ['Supplier directory', 'Purchase order creation', 'Delivery confirmation', 'PO history and audit'],
        roles: 'Manager, Tenant Owner',
    },
    {
        icon: DollarSign,
        color: '#34d399',
        name: 'Payroll',
        path: '/app/payroll',
        description: 'Process employee payroll runs, configure pay grades, and manage deductions.',
        features: ['Payroll run generation', 'SSS/PhilHealth/Pag-IBIG deductions', 'Overtime and holiday pay', 'Payslip generation', 'Payroll audit trail'],
        roles: 'HR, Manager, Tenant Owner',
    },
    {
        icon: Users,
        color: '#a78bfa',
        name: 'Employees',
        path: '/app/employees',
        description: 'Manage employee records, roles, and work schedules.',
        features: ['Employee profiles', 'Role assignment', 'Schedule management', 'Time-in/Time-out records'],
        roles: 'HR, Manager, Tenant Owner',
    },
    {
        icon: DollarSign,
        color: '#f472b6',
        name: 'Finance / Ledger',
        path: '/app/finance/ledger',
        description: 'Double-entry general ledger for financial reporting and journal entries.',
        features: ['Journal entry creation', 'Account chart management', 'Trial balance', 'Income statement view'],
        roles: 'Accountant, Tenant Owner',
    },
    {
        icon: BarChart3,
        color: '#38bdf8',
        name: 'Reports & Analytics',
        path: '/app/reports',
        description: 'Data-driven insights across sales, inventory, payroll, and procurement.',
        features: ['Best sellers & slow movers', 'Association analysis', 'Profitability matrix', 'Traffic patterns', 'Inventory turnover'],
        roles: 'Manager, Tenant Owner',
    },
    {
        icon: GitBranch,
        color: '#94a3b8',
        name: 'Branches',
        path: '/app/branches',
        description: 'Manage multiple outlet locations under a single tenant account.',
        features: ['Branch creation and management', 'Per-branch inventory view', 'Staff assignment per branch'],
        roles: 'Tenant Owner',
    },
    {
        icon: ClipboardCheck,
        color: '#fbbf24',
        name: 'Void Approvals',
        path: '/app/approvals',
        description: 'Review and resolve void and soft-delete requests submitted by staff.',
        features: ['Pending request queue', 'Approve or reject with notes', 'Full resolution history', 'Cross-tab live sync'],
        roles: 'Manager, Tenant Owner',
    },
    {
        icon: Archive,
        color: '#64748b',
        name: 'Archive',
        path: '/app/archive',
        description: 'View soft-deleted records pending permanent removal. Records are auto-purged after 90 days.',
        features: ['Soft-deleted products, employees, suppliers, POs', 'Restore records before 90-day deadline', 'Auto-purge by Hangfire background job'],
        roles: 'Manager, Tenant Owner',
    },
    {
        icon: Shield,
        color: '#f87171',
        name: 'Audit Logs',
        path: '/app/audit',
        description: 'Immutable security and system event trail. New security events appear live via SignalR.',
        features: ['Security log: logins, failures, brute force', 'System log: CRUD events per module', 'Real-time live indicator (SignalR)', 'IP geolocation', 'CSV export'],
        roles: 'Manager, Tenant Owner',
    },
    {
        icon: Settings,
        color: '#9ca3af',
        name: 'Settings',
        path: '/app/settings',
        description: 'Configure business settings, discounts, integrations, and the public café page.',
        features: ['Business profile', 'Discount manager', 'Café landing page customizer', 'Database management', 'Tax & fee configuration'],
        roles: 'Tenant Owner',
    },
    {
        icon: CreditCard,
        color: '#818cf8',
        name: 'Billing',
        path: '/app/billing',
        description: 'Manage your BrewTracks subscription plan and invoices.',
        features: ['Subscription plan overview', 'Invoice history', 'Upgrade/downgrade plan'],
        roles: 'Tenant Owner',
    },
];

// ─── Quick Reference ──────────────────────────────────────────────────────
const QUICK_REF = [
    {
        category: 'Keyboard Shortcuts',
        items: [
            { label: 'Global Search', value: 'Ctrl + K' },
            { label: 'Toggle Sidebar', value: 'Ctrl + B' },
            { label: 'Go to Dashboard', value: 'Alt + H' },
            { label: 'Go to POS', value: 'Alt + P' },
        ],
    },
    {
        category: 'Void & Delete Flow',
        items: [
            { label: 'Submit request', value: 'Any module → Delete/Void button' },
            { label: 'View pending', value: 'Sidebar → Void Approvals' },
            { label: 'Approve/Reject', value: 'Manager or Tenant Owner only' },
            { label: 'Auto-purge after', value: '90 days from soft-delete' },
        ],
    },
    {
        category: 'Security Events',
        items: [
            { label: 'Failed logins logged', value: 'Yes — actor name captured' },
            { label: 'Brute force detection', value: '5 attempts per minute per IP' },
            { label: 'Live updates', value: 'SignalR — Audit Logs page' },
            { label: 'IP geolocation', value: 'Auto-resolved on each event' },
        ],
    },
    {
        category: 'API & Integrations',
        items: [
            { label: 'Cloudflare Turnstile', value: 'Required for login (bot protection)' },
            { label: 'Sentry', value: 'Error tracking (DSN in appsettings)' },
            { label: 'ip-api.com', value: 'IP geolocation (HTTP, free tier)' },
            { label: 'SignalR', value: 'Real-time events (/hubs/...)' },
        ],
    },
];

// ─── Components ───────────────────────────────────────────────────────────
const TermsSection = ({ title, body }) => (
    <div className="space-y-2">
        <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{body}</p>
    </div>
);

const ModuleCard = ({ mod }) => {
    const Icon = mod.icon;
    const [expanded, setExpanded] = useState(false);
    return (
        <div className="rounded-2xl border p-4 space-y-2 cursor-pointer transition-all hover:border-opacity-70"
            style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}
            onClick={() => setExpanded(v => !v)}>
            <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl flex-shrink-0" style={{ background: `${mod.color}18` }}>
                    <Icon size={18} style={{ color: mod.color }} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{mod.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{mod.path}</p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full" style={{ background: 'var(--surface-base)', color: 'var(--text-muted)' }}>
                    {mod.roles}
                </span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{mod.description}</p>
            {expanded && (
                <ul className="space-y-1 pt-1">
                    {mod.features.map(f => (
                        <li key={f} className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                            <CheckCircle2 size={11} style={{ color: mod.color, flexShrink: 0 }} />
                            {f}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

// ─── Page ─────────────────────────────────────────────────────────────────
export const HelpPage = () => {
    const [tab, setTab] = useState('guide');

    return (
        <div className="space-y-5 page-enter">
            <SectionHeader
                title="Help & Terms"
                subtitle="Module guide, usage reference, and Terms & Conditions"
            />

            <TabBar
                active={tab}
                onChange={setTab}
                tabs={[
                    { id: 'guide', label: 'Module Guide', icon: BookOpen },
                    { id: 'quick', label: 'Quick Reference', icon: Zap },
                    { id: 'terms', label: 'Terms & Conditions', icon: FileText },
                ]}
            />

            {/* ── Module Guide ── */}
            {tab === 'guide' && (
                <div className="space-y-3">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs"
                        style={{ background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.2)', color: '#60a5fa' }}>
                        <Info size={13} />
                        Click any module card to expand its feature list.
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {MODULES.map(mod => <ModuleCard key={mod.name} mod={mod} />)}
                    </div>
                </div>
            )}

            {/* ── Quick Reference ── */}
            {tab === 'quick' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {QUICK_REF.map(section => (
                        <div key={section.category} className="rounded-2xl border p-4 space-y-3"
                            style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}>
                            <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{section.category}</p>
                            <table className="w-full text-xs">
                                <tbody>
                                    {section.items.map(item => (
                                        <tr key={item.label} className="border-b last:border-0"
                                            style={{ borderColor: 'var(--surface-border)' }}>
                                            <td className="py-2 pr-4" style={{ color: 'var(--text-muted)' }}>{item.label}</td>
                                            <td className="py-2 font-mono font-semibold text-right" style={{ color: 'var(--text-primary)' }}>{item.value}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}
                </div>
            )}

            {/* ── Terms & Conditions ── */}
            {tab === 'terms' && (
                <div className="space-y-3">
                    <div className="flex items-start gap-2 px-3 py-2 rounded-xl text-xs"
                        style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', color: '#fbbf24' }}>
                        <AlertTriangle size={13} className="mt-0.5 flex-shrink-0" />
                        These terms govern use of the BrewTracks platform. By using the system, you agree to all conditions below.
                    </div>
                    <div className="rounded-2xl border p-6 space-y-6 max-w-3xl"
                        style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}>
                        <div className="flex items-center gap-3">
                            <FileText size={22} style={{ color: 'var(--color-primary)' }} />
                            <div>
                                <p className="font-black text-base" style={{ color: 'var(--text-primary)' }}>BrewTracks Terms & Conditions</p>
                                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Last updated: June 2025 · Version 5.0</p>
                            </div>
                        </div>
                        <div className="space-y-5">
                            {TERMS_SECTIONS.map(s => <TermsSection key={s.title} {...s} />)}
                        </div>
                        <p className="text-xs pt-2 border-t" style={{ borderColor: 'var(--surface-border)', color: 'var(--text-muted)' }}>
                            For questions about these terms, contact your system administrator or BrewTracks support.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
