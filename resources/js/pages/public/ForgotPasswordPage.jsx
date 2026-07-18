// ─── Forgot Password Page ─────────────────────────────────────────────────
// User enters their email; API sends a one-time reset link via Brevo.

import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { Turnstile } from '@marsidev/react-turnstile';

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '1x00000000000000000000AA';

// Tenant ID from session storage (set by apiClient on login / from URL params)
const getStoredTenantId = () => {
    try {
        return sessionStorage.getItem('bt_tenant_id') || '1';
    } catch {
        return '1';
    }
};

export function ForgotPasswordPage() {
    const captchaRef = useRef(null);
    const [email, setEmail] = useState('');
    const [captchaToken, setCaptcha] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!email) { setError('Please enter your email address.'); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }
        if (!captchaToken) { setError('Please complete the CAPTCHA challenge.'); return; }

        setLoading(true);
        try {
            await axios.post(
                '/api/auth/forgot-password',
                { email, captchaToken },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Tenant-ID': getStoredTenantId(),
                    },
                },
            );
            setSubmitted(true);
        } catch (err) {
            const status = err?.response?.status;
            if (status === 503) {
                setError(
                    err?.response?.data?.message ||
                    'Email delivery is currently unavailable. Please contact support.'
                );
            } else if (!err.response) {
                setError('Cannot reach the server. Check your connection.');
            } else {
                const msg = err?.response?.data?.message
                    || err?.response?.data?.title
                    || 'Something went wrong. Please try again.';
                setError(msg);
            }
            setCaptcha('');
            captchaRef.current?.reset();
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4"
            style={{ background: 'var(--surface-base)' }}>
            <div className="w-full max-w-md">
                {/* Card */}
                <div className="rounded-2xl border p-8 shadow-lg"
                    style={{ background: 'var(--surface-card)', borderColor: 'var(--border-color)' }}>
                    {submitted ? (
                        /* ── Success state ── */
                        <div className="text-center space-y-4">
                            <CheckCircle className="mx-auto" size={48} color="#22c55e" />
                            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                                Check your inbox
                            </h2>
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                If an account exists for <strong>{email}</strong>, a password reset link has been
                                sent. The link expires in 15 minutes.
                            </p>
                            <Link to="/login"
                                className="inline-flex items-center gap-2 text-sm font-medium transition-colors hover:underline"
                                style={{ color: 'var(--color-primary)' }}>
                                <ArrowLeft size={14} /> Back to login
                            </Link>
                        </div>
                    ) : (
                        /* ── Form state ── */
                        <>
                            <div className="mb-6">
                                <h2 className="text-xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                                    Forgot your password?
                                </h2>
                                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                    Enter your email and we'll send you a reset link.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-medium mb-1.5"
                                        style={{ color: 'var(--text-secondary)' }}>
                                        Email address
                                    </label>
                                    <div className="relative">
                                        <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                                            style={{ color: 'var(--text-muted)' }} />
                                        <input
                                            type="email"
                                            autoComplete="email"
                                            placeholder="you@example.com"
                                            value={email}
                                            onChange={(e) => { setEmail(e.target.value); setError(''); }}
                                            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
                                            style={{
                                                background: 'var(--surface-input)',
                                                border: '1px solid var(--border-color)',
                                                color: 'var(--text-primary)',
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Cloudflare Turnstile */}
                                <div>
                                    <Turnstile
                                        ref={captchaRef}
                                        siteKey={TURNSTILE_SITE_KEY}
                                        onSuccess={(t) => { setCaptcha(t); setError(''); }}
                                        onExpire={() => setCaptcha('')}
                                        options={{ theme: 'dark' }}
                                    />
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
                                    {loading ? 'Sending…' : 'Send reset link'}
                                </button>

                                {/* Back link */}
                                <Link to="/login"
                                    className="flex items-center justify-center gap-1.5 text-sm transition-colors hover:underline"
                                    style={{ color: 'var(--text-secondary)' }}>
                                    <ArrowLeft size={14} /> Back to login
                                </Link>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
