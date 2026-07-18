// ─── Reset Password Page ──────────────────────────────────────────────────
// Reads ?token= from the URL, lets the user set a new password.

import { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { PasswordStrengthMeter } from '../../components/ui/PasswordStrengthMeter';

const TENANT_ID = '1';

export function ResetPasswordPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token') ?? '';

    const [password, setPassword] = useState('');
    const [confirmPw, setConfirmPw] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);

    if (!token) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4"
                style={{ background: 'var(--surface-base)' }}>
                <div className="text-center space-y-3">
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        Invalid or missing reset token.
                    </p>
                    <Link to="/forgot-password" className="text-sm hover:underline"
                        style={{ color: 'var(--color-primary)' }}>
                        Request a new link
                    </Link>
                </div>
            </div>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!password) { setError('Please enter a new password.'); return; }
        if (password !== confirmPw) { setError('Passwords do not match.'); return; }
        if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }

        setLoading(true);
        try {
            await axios.post(
                '/api/auth/reset-password',
                { token, newPassword: password },
                { headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': TENANT_ID } },
            );
            setDone(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            const msg = err?.response?.data?.message
                || err?.response?.data?.title
                || 'Reset failed. The link may have expired.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4"
            style={{ background: 'var(--surface-base)' }}>
            <div className="w-full max-w-md">
                <div className="rounded-2xl border p-8 shadow-lg"
                    style={{ background: 'var(--surface-card)', borderColor: 'var(--border-color)' }}>
                    {done ? (
                        <div className="text-center space-y-4">
                            <CheckCircle className="mx-auto" size={48} color="#22c55e" />
                            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                                Password updated!
                            </h2>
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                You'll be redirected to the login page in a moment.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="mb-6">
                                <h2 className="text-xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                                    Set a new password
                                </h2>
                                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                    Choose a strong password for your account.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                                {/* New password */}
                                <div>
                                    <label className="block text-sm font-medium mb-1.5"
                                        style={{ color: 'var(--text-secondary)' }}>
                                        New password
                                    </label>
                                    <div className="relative">
                                        <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                                            style={{ color: 'var(--text-muted)' }} />
                                        <input
                                            type={showPass ? 'text' : 'password'}
                                            autoComplete="new-password"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => { setPassword(e.target.value); setError(''); }}
                                            className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none"
                                            style={{
                                                background: 'var(--surface-input)',
                                                border: '1px solid var(--border-color)',
                                                color: 'var(--text-primary)',
                                            }}
                                        />
                                        <button type="button" tabIndex={-1}
                                            className="absolute right-3 top-1/2 -translate-y-1/2"
                                            style={{ color: 'var(--text-muted)' }}
                                            onClick={() => setShowPass(v => !v)}>
                                            {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                                        </button>
                                    </div>
                                    <PasswordStrengthMeter password={password} />
                                </div>

                                {/* Confirm password */}
                                <div>
                                    <label className="block text-sm font-medium mb-1.5"
                                        style={{ color: 'var(--text-secondary)' }}>
                                        Confirm password
                                    </label>
                                    <div className="relative">
                                        <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                                            style={{ color: 'var(--text-muted)' }} />
                                        <input
                                            type={showPass ? 'text' : 'password'}
                                            autoComplete="new-password"
                                            placeholder="••••••••"
                                            value={confirmPw}
                                            onChange={(e) => { setConfirmPw(e.target.value); setError(''); }}
                                            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
                                            style={{
                                                background: 'var(--surface-input)',
                                                border: '1px solid var(--border-color)',
                                                color: 'var(--text-primary)',
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Error */}
                                {error && (
                                    <p className="text-xs rounded-lg px-3 py-2"
                                        style={{ background: '#fee2e2', color: '#b91c1c' }}>
                                        {error}
                                    </p>
                                )}

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-2.5 rounded-xl text-sm font-semibold transition-opacity disabled:opacity-50"
                                    style={{ background: 'var(--color-primary)', color: '#fff' }}
                                >
                                    {loading ? 'Updating…' : 'Update password'}
                                </button>

                                <Link to="/login"
                                    className="flex justify-center text-sm hover:underline"
                                    style={{ color: 'var(--text-secondary)' }}>
                                    Cancel
                                </Link>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
