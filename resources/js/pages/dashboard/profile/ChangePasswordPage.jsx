// ─── Change Password Page ─────────────────────────────────────────────────
// Shown when a user has `mustChangePassword: true` (e.g. after onboarding).
// Uses PUT /api/auth/password to change the password, then redirects to /app/dashboard.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';
import { useChangePassword } from '../../../hooks/useApi';
import { Card, Button, SectionHeader } from '../../../components/ui/index';
import { Lock, Eye, EyeOff, ShieldCheck, AlertTriangle, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

const PWD_RULES = [
    { label: 'At least 8 characters', test: (pw) => pw.length >= 8 },
    { label: 'Contains an uppercase letter', test: (pw) => /[A-Z]/.test(pw) },
    { label: 'Contains a lowercase letter', test: (pw) => /[a-z]/.test(pw) },
    { label: 'Contains a number', test: (pw) => /[0-9]/.test(pw) },
    { label: 'Contains a special character', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

export const ChangePasswordPage = () => {
    const navigate = useNavigate();
    const { user, isDemoMode } = useAuthStore();
    const changePasswordMutation = useChangePassword();

    const [currentPw, setCurrentPw] = useState('');
    const [newPw, setNewPw] = useState('');
    const [confirmPw, setConfirmPw] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const allRulesPass = PWD_RULES.every((r) => r.test(newPw));
    const passwordsMatch = newPw === confirmPw && confirmPw.length > 0;
    const canSubmit = currentPw.length > 0 && allRulesPass && passwordsMatch;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!canSubmit) return;

        // Demo mode: just skip the API call and redirect
        if (isDemoMode) {
            toast.success('Password changed! (Demo mode)');
            navigate('/app/dashboard', { replace: true });
            return;
        }

        try {
            await changePasswordMutation.mutateAsync({
                currentPassword: currentPw,
                newPassword: newPw,
            });
            toast.success('Password changed successfully! Please log in again.');
            navigate('/login', { replace: true });
        } catch {
            // Error toast handled by mutation's onError
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-full max-w-md space-y-5 page-enter">
                <div className="text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                        style={{ background: 'color-mix(in srgb, var(--color-primary) 15%, transparent)' }}>
                        <ShieldCheck size={28} style={{ color: 'var(--color-primary)' }} />
                    </div>
                    <h1 className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>Set Your Password</h1>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                        Your account requires a password change before continuing.
                    </p>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Current Password */}
                        <div>
                            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                                Current / Temporary Password
                            </label>
                            <div className="relative">
                                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                                <input
                                    id="change-pw-current"
                                    type={showCurrent ? 'text' : 'password'}
                                    value={currentPw}
                                    onChange={(e) => setCurrentPw(e.target.value)}
                                    placeholder="Enter current password"
                                    autoComplete="current-password"
                                    className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none"
                                    style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
                                />
                                <button type="button" onClick={() => setShowCurrent((v) => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                                    {showCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                            </div>
                        </div>

                        {/* New Password */}
                        <div>
                            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                                New Password
                            </label>
                            <div className="relative">
                                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                                <input
                                    id="change-pw-new"
                                    type={showNew ? 'text' : 'password'}
                                    value={newPw}
                                    onChange={(e) => setNewPw(e.target.value)}
                                    placeholder="Create a new password"
                                    autoComplete="new-password"
                                    className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none"
                                    style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
                                />
                                <button type="button" onClick={() => setShowNew((v) => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                                    {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                            </div>
                        </div>

                        {/* Password strength rules */}
                        {newPw.length > 0 && (
                            <div className="rounded-xl p-3 space-y-1.5" style={{ background: 'var(--surface-raised)' }}>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Password Requirements</p>
                                {PWD_RULES.map((rule) => {
                                    const pass = rule.test(newPw);
                                    return (
                                        <div key={rule.label} className="flex items-center gap-2 text-xs">
                                            <span style={{ color: pass ? 'var(--color-success)' : 'var(--color-error)' }}>
                                                {pass ? <Check size={12} className="text-emerald-500" /> : <X size={12} className="text-red-400" />}
                                            </span>
                                            <span style={{ color: pass ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                                                {rule.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                                Confirm New Password
                            </label>
                            <div className="relative">
                                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                                <input
                                    id="change-pw-confirm"
                                    type={showConfirm ? 'text' : 'password'}
                                    value={confirmPw}
                                    onChange={(e) => setConfirmPw(e.target.value)}
                                    placeholder="Re-enter new password"
                                    autoComplete="new-password"
                                    className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none"
                                    style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
                                />
                                <button type="button" onClick={() => setShowConfirm((v) => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                                    {showConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                            </div>
                            {confirmPw && !passwordsMatch && (
                                <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--color-error)' }}>
                                    <AlertTriangle size={11} /> Passwords do not match.
                                </p>
                            )}
                        </div>

                        <Button
                            id="change-pw-submit"
                            type="submit"
                            variant="brand"
                            size="lg"
                            fullWidth
                            disabled={!canSubmit || changePasswordMutation.isPending}
                            leftIcon={<Lock size={15} />}
                        >
                            {changePasswordMutation.isPending ? 'Changing...' : 'Set New Password'}
                        </Button>
                    </form>
                </Card>
            </div>
        </div>
    );
};
