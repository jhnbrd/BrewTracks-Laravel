// ─── Settings Page V2 ─────────────────────────────────────────────────────
// Theme switcher (preset + primary/secondary/accent), cafe config, dark/light.

import { useState, useEffect, useRef } from 'react';
import { Palette, Globe, Bell, Shield, Database, HardDrive, Moon, Sun, Check, Save } from 'lucide-react';
import { FaIcon } from '../../../utils/faIcons';
import { useThemeStore, THEME_PRESETS } from '../../../store/useThemeStore';
import { useTenantStore } from '../../../store/useTenantStore';
import { useAlertStore } from '../../../store/useAlertStore';
import { SectionHeader, Button, Card, Input, Toggle, TabBar, Badge } from '../../../components/ui/index';
import { useSettings, useUpdateSettings, useSendTestEmail, useCreateBackup, useExportTenant, useRestoreBackup } from '../../../hooks/useApi';
import { downloadJson, downloadCsv } from '../../../utils/exportCsv';
import { clsx } from 'clsx';

const COLOR_INPUTS = [
    { key: 'primary', label: 'Primary Color', hint: 'Main brand color — buttons, active nav, charts' },
    { key: 'secondary', label: 'Secondary Color', hint: 'Background accents, gradients' },
    { key: 'accent', label: 'Accent Color', hint: 'Highlights, badges, data points' },
];

export const SettingsPage = () => {
    const { mode, toggleMode, preset, applyPreset, applyCustomColors } = useThemeStore();
    const { tenant } = useTenantStore();
    const { success } = useAlertStore();
    const testEmailMut = useSendTestEmail();
    const backupMut = useCreateBackup();
    const exportMut = useExportTenant();
    const restoreMut = useRestoreBackup();
    const restoreInputRef = useRef(null);
    const [restoreFile, setRestoreFile] = useState(null);
    const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);
    const [tab, setTab] = useState('theme');

    // ── Theme / color state (local — theme store handles persistence) ─────
    const [customColors, setCustomColors] = useState({
        primary: preset.colors.primary,
        primaryLight: preset.colors.primaryLight,
        primaryDark: preset.colors.primaryDark,
        secondary: preset.colors.secondary,
        secondaryLight: preset.colors.secondaryLight,
        secondaryDark: preset.colors.secondaryDark,
        accent: preset.colors.accent,
        accentLight: preset.colors.accentLight,
        accentDark: preset.colors.accentDark,
    });

    // ── Notification state (UI-only, no backend field yet) ────────────────
    const [notifSettings, setNotifSettings] = useState({
        lowStock: true, newOrder: true, voidAlert: true, securityAlert: true, dailySummary: false,
    });

    // ── API-backed form states ─────────────────────────────────────────────
    const [cafeForm, setCafeForm] = useState({
        businessName: '', currency: 'PHP', taxRate: 0, vatRegistered: false,
    });
    const [secToggles, setSecToggles] = useState({
        webcamClockInRequired: false,
        qrOrderingEnabled: false,
        ledgerEnabled: true,
        discountsEnabled: true,
        scPwdDiscountEnabled: true,
    });
    const [retentionYears, setRetentionYears] = useState(3);
    const [autoBackup, setAutoBackup] = useState(true);
    const [backupSchedule, setBackupSchedule] = useState('daily');
    const [backupCount, setBackupCount] = useState(7);

    const handleBackupNow = async () => {
        try {
            await backupMut.mutateAsync();
            success('Backup Created', 'Database backup stored on server.');
        } catch { /* toast from hook */ }
    };

    const handleExportJson = async () => {
        try {
            const data = await exportMut.mutateAsync();
            downloadJson(`brewtracks-export-${new Date().toISOString().slice(0, 10)}.json`, data);
            success('Export Complete', 'JSON file downloaded.');
        } catch { /* toast from hook */ }
    };

    const handleExportCsv = async () => {
        try {
            const data = await exportMut.mutateAsync();
            const payload = data?.payload ?? data?.data ?? data;
            const products = payload?.products ?? [];
            downloadCsv(
                `brewtracks-products-${new Date().toISOString().slice(0, 10)}.csv`,
                ['Product ID', 'Name', 'Price'],
                products.map((p) => [p.productId ?? p.ProductId, p.productName ?? p.ProductName, p.price ?? p.Price]),
            );
            success('Export Complete', 'Product CSV downloaded.');
        } catch { /* toast from hook */ }
    };

    const handleRestorePick = (file) => {
        if (!file) return;
        setRestoreFile(file);
        setShowRestoreConfirm(true);
    };

    const handleRestoreConfirm = async () => {
        if (!restoreFile) return;
        try {
            await restoreMut.mutateAsync(restoreFile);
            setShowRestoreConfirm(false);
            setRestoreFile(null);
            success('Restore Complete', 'Data restored. Refresh the page if needed.');
        } catch { /* toast from hook */ }
    };

    // ── Hooks ─────────────────────────────────────────────────────────────
    const { data: settingsData, isLoading: settingsLoading } = useSettings();
    const updateSettingsMut = useUpdateSettings();

    // ── Seed controlled state once API data arrives ───────────────────────
    useEffect(() => {
        if (!settingsData) return;
        setCafeForm({
            businessName: settingsData.businessName ?? '',
            currency: settingsData.currency ?? 'PHP',
            taxRate: settingsData.taxRate ?? 0,
            vatRegistered: settingsData.vatRegistered ?? false,
        });
        setSecToggles({
            webcamClockInRequired: settingsData.webcamClockInRequired ?? false,
            qrOrderingEnabled: settingsData.qrOrderingEnabled ?? false,
            ledgerEnabled: settingsData.ledgerEnabled ?? true,
            discountsEnabled: settingsData.discountsEnabled ?? true,
            scPwdDiscountEnabled: settingsData.scPwdDiscountEnabled ?? true,
        });
        setRetentionYears(settingsData.dataRetentionYears ?? 3);
        setBackupSchedule(settingsData.backupSchedule ?? 'daily');
    }, [settingsData]);

    const applyCustom = () => {
        applyCustomColors(customColors);
        success('Theme Applied', 'Your custom colors are now active.');
    };

    return (
        <div className="space-y-5 page-enter max-w-3xl">
            <SectionHeader title="Settings" subtitle="Customize your BrewTracks dashboard" />

            <TabBar
                active={tab}
                onChange={setTab}
                tabs={[
                    { id: 'theme', label: 'Appearance', icon: Palette },
                    { id: 'cafe', label: 'Cafe Info', icon: Globe },
                    { id: 'notif', label: 'Notifications', icon: Bell },
                    { id: 'security', label: 'Security', icon: Shield },
                    { id: 'retention', label: 'Data Retention', icon: Database },
                    { id: 'database', label: 'Database', icon: HardDrive },
                ]}
            />

            {/* Theme Tab */}
            {tab === 'theme' && (
                <div className="space-y-5">
                    {/* Dark/Light toggle */}
                    <Card>
                        <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Display Mode</h2>
                        <div className="flex gap-3">
                            {['dark', 'light'].map((m) => (
                                <button
                                    key={m}
                                    id={`settings-mode-${m}`}
                                    onClick={() => mode !== m && toggleMode()}
                                    className={clsx(
                                        'flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold text-sm transition-all'
                                    )}
                                    style={{
                                        borderColor: mode === m ? 'var(--color-primary)' : 'var(--surface-border)',
                                        background: mode === m ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)' : 'var(--surface-raised)',
                                        color: mode === m ? 'var(--color-primary)' : 'var(--text-muted)',
                                    }}
                                >
                                    {m === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                                    {m.charAt(0).toUpperCase() + m.slice(1)} Mode
                                    {mode === m && <Check size={14} />}
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Color Presets */}
                    <Card>
                        <h2 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Color Presets</h2>
                        <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                            Instantly apply a full color palette (primary + secondary + accent).
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {THEME_PRESETS.map((p) => (
                                <button
                                    key={p.id}
                                    id={`settings-preset-${p.id}`}
                                    onClick={() => { applyPreset(p.id); success('Preset Applied', `${p.name} theme is now active.`); }}
                                    className={clsx('flex items-center gap-2.5 px-3 py-3 rounded-xl border-2 text-left transition-all')}
                                    style={{
                                        borderColor: preset.id === p.id ? 'var(--color-primary)' : 'var(--surface-border)',
                                        background: 'var(--surface-raised)',
                                    }}
                                >
                                    <FaIcon icon={p.id} size={20} style={{ color: 'var(--color-primary)' }} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{p.name}</p>
                                        <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{p.description}</p>
                                    </div>
                                    <div className="flex flex-col gap-1 flex-shrink-0">
                                        {['primary', 'secondary', 'accent'].map((k) => (
                                            <div key={k} className="w-3 h-3 rounded-full" style={{ background: p.colors[k] }} />
                                        ))}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Custom Color Picker */}
                    <Card>
                        <h2 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Custom Colors</h2>
                        <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                            Override individual colors. Click "Apply" to preview.
                        </p>
                        <div className="space-y-4">
                            {COLOR_INPUTS.map(({ key, label, hint }) => (
                                <div key={key} className="flex items-center gap-4">
                                    <input
                                        type="color"
                                        value={customColors[key]}
                                        onChange={(e) => setCustomColors({ ...customColors, [key]: e.target.value })}
                                        className="w-12 h-10 rounded-xl cursor-pointer border"
                                        style={{ borderColor: 'var(--surface-border)' }}
                                        id={`color-${key}`}
                                    />
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{label}</p>
                                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{hint}</p>
                                    </div>
                                    <code className="text-xs font-mono px-2 py-1 rounded-lg" style={{ background: 'var(--surface-raised)', color: customColors[key] }}>
                                        {customColors[key]}
                                    </code>
                                </div>
                            ))}
                            <Button variant="brand" size="md" onClick={applyCustom} fullWidth leftIcon={<Palette size={14} />}>
                                Apply Custom Colors
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Cafe Info Tab */}
            {tab === 'cafe' && (
                <Card>
                    <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Cafe Information</h2>
                    {settingsLoading ? (
                        <p className="text-sm py-4 text-center" style={{ color: 'var(--text-muted)' }}>Loading…</p>
                    ) : (
                        <div className="space-y-4">
                            <Input
                                label="Business Name"
                                value={cafeForm.businessName}
                                onChange={(e) => setCafeForm((f) => ({ ...f, businessName: e.target.value }))}
                                placeholder={tenant?.name ?? "Your Business Name"}
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Currency</label>
                                    <select
                                        value={cafeForm.currency}
                                        onChange={(e) => setCafeForm((f) => ({ ...f, currency: e.target.value }))}
                                        className="w-full rounded-xl px-3 py-2 text-sm border"
                                        style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)', color: 'var(--text-primary)' }}
                                    >
                                        {['PHP', 'USD', 'EUR', 'SGD', 'MYR'].map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                                <Input
                                    label="Tax Rate (%)"
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    value={cafeForm.taxRate}
                                    onChange={(e) => setCafeForm((f) => ({ ...f, taxRate: parseFloat(e.target.value) || 0 }))}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'var(--surface-border-soft)' }}>
                                <div>
                                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>VAT Registered</p>
                                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Enable BIR VAT registration — affects receipts and reports</p>
                                </div>
                                <Toggle
                                    checked={cafeForm.vatRegistered}
                                    onChange={(v) => setCafeForm((f) => ({ ...f, vatRegistered: v }))}
                                />
                            </div>
                            <Button
                                variant="brand"
                                size="md"
                                leftIcon={<Save size={14} />}
                                disabled={updateSettingsMut.isPending}
                                onClick={() => updateSettingsMut.mutate({
                                    businessName: cafeForm.businessName,
                                    currency: cafeForm.currency,
                                    taxRate: cafeForm.taxRate,
                                    vatRegistered: cafeForm.vatRegistered,
                                })}
                            >
                                {updateSettingsMut.isPending ? 'Saving…' : 'Save Changes'}
                            </Button>
                        </div>
                    )}
                </Card>
            )}

            {/* Notifications Tab */}
            {tab === 'notif' && (
                <Card>
                    <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Notification Preferences</h2>
                    <div className="space-y-4">
                        {[
                            { key: 'lowStock', label: 'Low Stock Alerts', desc: 'Get notified when ingredients fall below threshold' },
                            { key: 'newOrder', label: 'New Order Notifications', desc: 'Toast when a new POS order is placed' },
                            { key: 'voidAlert', label: 'Void / Refund Alerts', desc: 'Notify when an order is voided or refunded' },
                            { key: 'securityAlert', label: 'Security Alerts', desc: 'Brute force, failed logins, access violations' },
                            { key: 'dailySummary', label: 'Daily Summary Email', desc: 'End-of-day sales summary via email' },
                        ].map(({ key, label, desc }) => (
                            <div key={key} className="flex items-center justify-between gap-4 py-3 border-b" style={{ borderColor: 'var(--surface-border-soft)' }}>
                                <div>
                                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{label}</p>
                                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                                </div>
                                <Toggle
                                    checked={notifSettings[key]}
                                    onChange={(v) => setNotifSettings({ ...notifSettings, [key]: v })}
                                />
                            </div>
                        ))}
                        <Button variant="brand" size="md" leftIcon={<Save size={14} />} onClick={() => success('Saved', 'Notification preferences updated.')}>
                            Save Preferences
                        </Button>
                        <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--surface-border-soft)' }}>
                            <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Test Brevo SMTP</p>
                            <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                                Sends a test message to your account email to verify Brevo is configured in appsettings.
                            </p>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={testEmailMut.isPending}
                                onClick={() => testEmailMut.mutate()}
                            >
                                {testEmailMut.isPending ? 'Sending…' : 'Send Test Email'}
                            </Button>
                        </div>
                    </div>
                </Card>
            )}

            {/* Security Tab */}
            {tab === 'security' && (
                <div className="space-y-4">
                    <Card>
                        <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Security & Feature Flags</h2>
                        <div className="space-y-4">
                            {[
                                { key: 'webcamClockInRequired', label: 'Webcam Clock-In Required', desc: 'Employees must use webcam verification when clocking in' },
                                { key: 'qrOrderingEnabled', label: 'QR Ordering Enabled', desc: 'Allow customers to scan a QR code to place orders via the store page' },
                                { key: 'ledgerEnabled', label: 'Ledger / Finance Module', desc: 'Enable the double-entry ledger journal and finance reports' },
                                { key: 'discountsEnabled', label: 'Discounts Enabled', desc: 'Allow discount codes and promotional pricing at POS' },
                                { key: 'scPwdDiscountEnabled', label: 'SC / PWD Discount', desc: 'Apply mandatory senior citizen and persons with disabilities discounts' },
                            ].map(({ key, label, desc }) => (
                                <div key={key} className="flex items-center justify-between gap-4 py-3 border-b" style={{ borderColor: 'var(--surface-border-soft)' }}>
                                    <div>
                                        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{label}</p>
                                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                                    </div>
                                    <Toggle
                                        checked={secToggles[key]}
                                        onChange={(v) => setSecToggles((s) => ({ ...s, [key]: v }))}
                                    />
                                </div>
                            ))}
                            <Button
                                variant="brand"
                                size="md"
                                leftIcon={<Shield size={14} />}
                                disabled={updateSettingsMut.isPending}
                                onClick={() => updateSettingsMut.mutate({
                                    webcamClockInRequired: secToggles.webcamClockInRequired,
                                    qrOrderingEnabled: secToggles.qrOrderingEnabled,
                                    ledgerEnabled: secToggles.ledgerEnabled,
                                    discountsEnabled: secToggles.discountsEnabled,
                                    scPwdDiscountEnabled: secToggles.scPwdDiscountEnabled,
                                })}
                            >
                                {updateSettingsMut.isPending ? 'Saving…' : 'Save Security Settings'}
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Data Retention Tab */}
            {tab === 'retention' && (
                <div className="space-y-4">
                    <Card>
                        <h2 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Data Retention Policy</h2>
                        <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                            Records older than the selected period will be automatically archived and permanently deleted. This applies to orders, audit logs, and payroll history.
                        </p>
                        <div className="space-y-5">
                            {/* Slider */}
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Retention Period</label>
                                    <span className="text-base font-black" style={{ color: 'var(--color-primary)' }}>{retentionYears} years</span>
                                </div>
                                <input
                                    type="range"
                                    min={2}
                                    max={5}
                                    step={1}
                                    value={retentionYears}
                                    onChange={e => setRetentionYears(Number(e.target.value))}
                                    className="w-full"
                                    style={{ accentColor: 'var(--color-primary)' }}
                                />
                                <div className="flex justify-between mt-1">
                                    {[2, 3, 4, 5].map(y => (
                                        <span key={y} className="text-xs" style={{ color: retentionYears === y ? 'var(--color-primary)' : 'var(--text-disabled)' }}>
                                            {y}yr
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Info box */}
                            <div className="rounded-xl p-4" style={{ background: 'color-mix(in srgb, var(--color-warning) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--color-warning) 25%, transparent)' }}>
                                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-warning)' }}>What gets deleted?</p>
                                <ul className="text-xs space-y-1" style={{ color: 'var(--text-secondary)' }}>
                                    <li>• Completed/voided orders older than {retentionYears} years</li>
                                    <li>• Audit log entries older than {retentionYears} years</li>
                                    <li>• Processed payroll records older than {retentionYears} years</li>
                                    <li>• Depleted/discarded ingredient batch records older than {retentionYears} years</li>
                                </ul>
                            </div>

                            <Button
                                variant="brand"
                                size="md"
                                leftIcon={<Database size={14} />}
                                disabled={updateSettingsMut.isPending}
                                onClick={() => updateSettingsMut.mutate({ dataRetentionYears: retentionYears })}
                            >
                                {updateSettingsMut.isPending ? 'Saving…' : 'Save Retention Policy'}
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Database Tab */}
            {tab === 'database' && (
                <div className="space-y-5">
                    {/* Last backup status */}
                    <Card>
                        <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Backup Status</h2>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Last backup successful</p>
                                </div>
                                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                    {settingsData?.lastBackupAt
                                        ? `Last backup: ${new Date(settingsData.lastBackupAt).toLocaleString()} · Stored on server`
                                        : 'No backup recorded yet · Stored on server'}
                                </p>
                            </div>
                            <Button
                                variant="brand"
                                size="sm"
                                leftIcon={<HardDrive size={14} />}
                                disabled={backupMut.isPending}
                                onClick={handleBackupNow}
                            >
                                {backupMut.isPending ? 'Backing up…' : 'Backup Now'}
                            </Button>
                        </div>
                    </Card>

                    {/* Auto-backup schedule */}
                    <Card>
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Auto-Backup Schedule</h2>
                                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Automatically back up your data on a recurring schedule</p>
                            </div>
                            <div
                                onClick={() => setAutoBackup(v => !v)}
                                className="w-9 h-5 rounded-full relative cursor-pointer transition-colors flex-shrink-0"
                                style={{ background: autoBackup ? 'var(--color-primary)' : 'var(--surface-overlay)' }}
                            >
                                <div className={clsx('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform', autoBackup ? 'translate-x-4' : 'translate-x-0.5')} />
                            </div>
                        </div>
                        {autoBackup && (
                            <div className="space-y-3">
                                <div className="flex gap-2 flex-wrap">
                                    {['daily', 'weekly', 'monthly'].map(s => (
                                        <button key={s} onClick={() => setBackupSchedule(s)}
                                            className="px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
                                            style={{
                                                background: backupSchedule === s ? 'var(--color-primary)' : 'var(--surface-raised)',
                                                color: backupSchedule === s ? '#fff' : 'var(--text-muted)',
                                                border: '1px solid var(--surface-border)',
                                            }}>
                                            {s}
                                        </button>
                                    ))}
                                </div>
                                <div>
                                    <label className="flex items-center justify-between text-sm mb-2">
                                        <span style={{ color: 'var(--text-primary)' }}>Backups to keep</span>
                                        <span className="font-bold" style={{ color: 'var(--color-primary)' }}>{backupCount}</span>
                                    </label>
                                    <input
                                        type="range" min={3} max={30}
                                        value={backupCount}
                                        onChange={e => setBackupCount(Number(e.target.value))}
                                        className="w-full accent-primary"
                                        style={{ accentColor: 'var(--color-primary)' }}
                                    />
                                    <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                                        <span>3</span><span>30</span>
                                    </div>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    leftIcon={<Save size={14} />}
                                    disabled={updateSettingsMut.isPending}
                                    onClick={() => updateSettingsMut.mutate({ backupSchedule })}
                                >
                                    {updateSettingsMut.isPending ? 'Saving…' : 'Save Schedule'}
                                </Button>
                            </div>
                        )}
                    </Card>

                    {/* Export data */}
                    <Card>
                        <h2 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Export Full Data</h2>
                        <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>Download a complete copy of your business data for external use or migration.</p>
                        <div className="flex flex-wrap gap-3">
                            <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<Database size={14} />}
                                disabled={exportMut.isPending}
                                onClick={handleExportJson}
                            >
                                {exportMut.isPending ? 'Exporting…' : 'Export as JSON'}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<Database size={14} />}
                                disabled={exportMut.isPending}
                                onClick={handleExportCsv}
                            >
                                Export as CSV
                            </Button>
                        </div>
                    </Card>

                    {/* Restore from backup */}
                    <Card>
                        <h2 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Restore from Backup</h2>
                        <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                            Upload a .bak backup (full restore on SQL Server) or a .json export (settings only).
                        </p>
                        <input
                            ref={restoreInputRef}
                            type="file"
                            accept=".bak,.json,.db"
                            className="hidden"
                            onChange={(e) => handleRestorePick(e.target.files?.[0])}
                        />
                        <div
                            className="rounded-xl border-2 border-dashed flex flex-col items-center justify-center py-8 gap-3 cursor-pointer"
                            style={{ borderColor: 'var(--surface-border)' }}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => { e.preventDefault(); handleRestorePick(e.dataTransfer.files?.[0]); }}
                            onClick={() => restoreInputRef.current?.click()}
                        >
                            <HardDrive size={28} style={{ color: 'var(--text-muted)' }} />
                            <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                                Drop a .bak or .json file here, or click to browse
                            </p>
                            <Button variant="outline" size="sm" type="button" onClick={(e) => { e.stopPropagation(); restoreInputRef.current?.click(); }}>
                                Choose File
                            </Button>
                        </div>
                        <div className="mt-3 rounded-xl p-3" style={{ background: 'color-mix(in srgb, var(--color-error) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--color-error) 20%, transparent)' }}>
                            <p className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--color-error)' }}><FaIcon icon="warning" size={14} /> Restoring a .bak file overwrites all current data. This cannot be undone.</p>
                        </div>
                    </Card>

                    {showRestoreConfirm && restoreFile && (
                        <Card className="border-2" style={{ borderColor: 'var(--color-error)' }}>
                            <h3 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Confirm Restore</h3>
                            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                                Restore from <strong>{restoreFile.name}</strong>?
                                {restoreFile.name.endsWith('.json')
                                    ? ' Settings will be updated from the export file.'
                                    : ' All current tenant data will be replaced.'}
                            </p>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => { setShowRestoreConfirm(false); setRestoreFile(null); }}>Cancel</Button>
                                <Button variant="brand" size="sm" disabled={restoreMut.isPending} onClick={handleRestoreConfirm}>
                                    {restoreMut.isPending ? 'Restoring…' : 'Confirm Restore'}
                                </Button>
                            </div>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
};
