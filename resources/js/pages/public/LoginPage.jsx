// ─── Login Page — 2-Step Animated Flow ───────────────────────────────────────
// Step 1: Username + Cloudflare Turnstile
// Step 2 (fade): Confirm identity card + Password

import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore, SYSTEM_ROLES } from '../../store/useAuthStore';
import { Eye, EyeOff, ArrowRight, ChevronLeft, Lock, User, Building2 } from 'lucide-react';
import { Turnstile } from '@marsidev/react-turnstile';

// ── Tiny fade-slide transition helper ────────────────────────────────────────
const getHiddenTransform = (direction) =>
    direction === 'right' ? 'translateX(28px)' : 'translateX(-28px)';

const stepStyle = (visible, direction = 'right') => ({
    transition: 'opacity 0.32s ease, transform 0.32s ease',
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateX(0)' : getHiddenTransform(direction),
    pointerEvents: visible ? 'auto' : 'none',
    position: 'absolute',
    width: '100%',
    display: visible ? 'block' : 'none',
});

export const LoginPage = () => {
    const navigate = useNavigate();
    const { login, lookupUser, logout, currentRole, isAuthenticated } = useAuthStore();
    const captchaRef = useRef(null);
    // BO-12: "already logged in" modal
    const [alreadyLoggedInModal, setAlreadyLoggedInModal] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            setAlreadyLoggedInModal(true);
        }
    }, [isAuthenticated]);

    // ── Step state ───────────────────────────────────────────────────────────
    const [step, setStep] = useState(1); // 1 = username+captcha, 2 = password

    // Step 1
    const [username, setUsername] = useState('');
    const [captchaToken, setCaptchaToken] = useState('');
    const [lookupLoading, setLookupLoading] = useState(false);
    const [step1Error, setStep1Error] = useState('');

    // Step 2 (populated after lookup)
    const [userInfo, setUserInfo] = useState(null);
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loginLoading, setLoginLoading] = useState(false);
    const [step2Error, setStep2Error] = useState('');

    // ── Step 1: Continue ─────────────────────────────────────────────────────
    const handleContinue = async (e) => {
        e.preventDefault();
        setStep1Error('');
        if (!username.trim()) { setStep1Error('Please enter your username.'); return; }

        setLookupLoading(true);
        const { data, error } = await lookupUser(username.trim());
        setLookupLoading(false);

        if (error) {
            setStep1Error(error);
            return;
        }

        setUserInfo(data);
        setStep(2);
    };

    // ── Step 2: Sign In ───────────────────────────────────────────────────────
    const passwordTooShort = password.length > 0 && password.length < 8;

    const handleSignIn = async (e) => {
        e.preventDefault();
        setStep2Error('');
        if (!password) { setStep2Error('Please enter your password.'); return; }
        if (password.length < 8) {
            setStep2Error('Password must be at least 8 characters.');
            return;
        }

        setLoginLoading(true);
        const errMsg = await login(username.trim(), password, captchaToken, {
            isSuperAdmin: !!userInfo?.isSuperAdmin,
        });
        setLoginLoading(false);

        if (errMsg) {
            setStep2Error(errMsg);
            return;
        }

        const state = useAuthStore.getState();
        if (state.mustChangePassword) { navigate('/change-password'); return; }
        const role = state.currentRole;
        navigate(role === SYSTEM_ROLES.SUPERADMIN ? '/app/superadmin' : '/app/dashboard');
    };

    // ── Go back to step 1 ─────────────────────────────────────────────────────
    const handleBack = () => {
        setStep(1);
        setPassword('');
        setStep2Error('');
        setUserInfo(null);
    };

    // ── Avatar / initials fallback ────────────────────────────────────────────
    const getInitials = (name = '') =>
        name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

    const dashboardPath = currentRole === SYSTEM_ROLES.SUPERADMIN ? '/app/superadmin' : '/app/dashboard';

    return (
        <div className="min-h-screen flex" style={{ background: 'var(--surface-base)' }}>
            {/* BO-12: Already logged in modal */}
            {alreadyLoggedInModal && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 9999,
                    background: 'rgba(0,0,0,0.6)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', padding: '1rem',
                }}>
                    <div style={{
                        background: 'var(--surface-card)',
                        border: '1px solid var(--surface-border)',
                        borderRadius: '1rem', padding: '2rem',
                        maxWidth: '380px', width: '100%', textAlign: 'center',
                    }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>👋</div>
                        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                            You're already logged in
                        </h2>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                            You have an active session. Continue to your dashboard or log out.
                        </p>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button
                                onClick={async () => {
                                    setAlreadyLoggedInModal(false);
                                    await logout();
                                }}
                                style={{
                                    flex: 1, padding: '0.625rem', borderRadius: '0.75rem',
                                    fontSize: '0.875rem', fontWeight: 600,
                                    background: 'var(--surface-raised)',
                                    color: 'var(--text-primary)',
                                    border: '1px solid var(--surface-border)', cursor: 'pointer',
                                }}
                            >
                                Log Out
                            </button>
                            <button
                                onClick={() => navigate(dashboardPath, { replace: true })}
                                style={{
                                    flex: 1, padding: '0.625rem', borderRadius: '0.75rem',
                                    fontSize: '0.875rem', fontWeight: 600,
                                    background: 'var(--color-primary)', color: '#fff',
                                    border: 'none', cursor: 'pointer',
                                }}
                            >
                                Continue to Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* ── Left decorative panel ─────────────────────────────────── */}
            <div
                className="hidden lg:flex flex-col justify-between w-[420px] flex-shrink-0 p-10 relative overflow-hidden"
                style={{ background: 'linear-gradient(160deg, #3B1F0E 0%, #5c3010 50%, #7c4220 100%)' }}
            >
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-amber-600/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-1/3 right-0 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl" />
                </div>
                <div className="relative">
                    <img src="/brewtracks-logo.png" alt="BrewTracks" className="h-12 w-auto" style={{ objectFit: 'contain' }} />
                </div>
                <div className="relative">
                    <h2 className="text-3xl font-black text-white leading-tight mb-4">
                        The Cafe OS<br />
                        <span className="text-amber-400">Built for Pinoy</span><br />
                        Coffee Shops.
                    </h2>
                    <p className="text-amber-100/60 text-sm leading-relaxed">
                        POS · Inventory · Payroll · Analytics · Procurement — all in one integrated platform.
                    </p>
                    <div className="mt-8 space-y-3">
                        {[
                            'Real-time ingredient deduction on every order',
                            'Auto-payroll from biometric clock-in data',
                            'Multi-branch analytics dashboard',
                            'Role-based access per staff member',
                        ].map((f) => (
                            <div key={f} className="flex items-center gap-2.5 text-sm text-amber-100/70">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                                {f}
                            </div>
                        ))}
                    </div>
                </div>
                <p className="relative text-xs text-amber-100/30">© 2026 BrewTracks · SaaS Data Solutions</p>
            </div>

            {/* ── Right panel ───────────────────────────────────────────── */}
            <div className="flex-1 flex flex-col justify-center items-center px-6 sm:px-12 py-12">
                <div className="w-full max-w-md">

                    {/* Mobile logo */}
                    <div className="lg:hidden mb-8">
                        <img src="/brewtracks-logo.png" alt="BrewTracks" className="h-10 w-auto" style={{ objectFit: 'contain' }} />
                    </div>

                    {/* Animated step container */}
                    <div style={{ position: 'relative', minHeight: '480px' }}>

                        {/* ── STEP 1: Username + Captcha ─────────────────── */}
                        <div style={stepStyle(step === 1, 'left')}>
                            <h1 className="text-2xl font-black mb-1" style={{ color: 'var(--text-primary)' }}>
                                Sign in to BrewTracks
                            </h1>
                            <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
                                Enter your username to get started.
                            </p>

                            <form onSubmit={handleContinue} className="space-y-5">
                                {/* Username */}
                                <div>
                                    <label htmlFor="login-username" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                                        Username
                                    </label>
                                    <div className="relative">
                                        <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                                        <input
                                            id="login-username"
                                            type="text"
                                            autoComplete="username"
                                            placeholder="e.g. admin123"
                                            value={username}
                                            onChange={(e) => { setUsername(e.target.value); setStep1Error(''); }}
                                            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
                                            style={{
                                                background: 'var(--surface-raised)',
                                                border: '1px solid var(--surface-border)',
                                                color: 'var(--text-primary)',
                                            }}
                                        />
                                    </div>
                                </div>

                                {step1Error && (
                                    <p className="text-xs px-3 py-2 rounded-lg" style={{ color: 'var(--color-error)', background: 'rgba(239,68,68,0.08)' }}>
                                        {step1Error}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={lookupLoading || !username.trim()}
                                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white transition-all duration-200 active:scale-98 disabled:opacity-60"
                                    style={{ background: 'var(--color-primary)' }}
                                >
                                    {lookupLoading ? (
                                        <>
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
                                            <span>Checking…</span>
                                        </>
                                    ) : (
                                        <>
                                            Continue
                                            <ArrowRight size={16} />
                                        </>
                                    )}
                                </button>
                            </form>

                            <p className="mt-6 text-sm text-center" style={{ color: 'var(--text-muted)' }}>
                                Don't have an account?{' '}
                                <Link to="/#pricing" className="font-semibold" style={{ color: 'var(--color-primary)' }}>
                                    Start your free trial
                                </Link>
                            </p>
                        </div>

                        {/* ── STEP 2: Confirm identity + Password ────────── */}
                        <div style={stepStyle(step === 2, 'right')}>
                            {/* Back button */}
                            <button
                                type="button"
                                onClick={handleBack}
                                className="inline-flex items-center gap-1.5 text-sm mb-6 transition-colors"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                <ChevronLeft size={14} />
                                Use a different account
                            </button>

                            <h1 className="text-2xl font-black mb-1" style={{ color: 'var(--text-primary)' }}>
                                Welcome back
                            </h1>
                            <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                                Confirm it's you and enter your password.
                            </p>

                            {/* Identity card */}
                            {userInfo && (
                                <div
                                    className="flex items-center gap-4 p-4 rounded-2xl mb-6"
                                    style={{
                                        background: 'var(--surface-raised)',
                                        border: '1px solid var(--surface-border)',
                                    }}
                                >
                                    {/* Avatar */}
                                    <div className="flex-shrink-0">
                                        {userInfo.avatarUrl ? (
                                            <img
                                                src={userInfo.avatarUrl}
                                                alt={userInfo.fullName}
                                                className="w-12 h-12 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div
                                                className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white"
                                                style={{ background: 'var(--color-primary)' }}
                                            >
                                                {getInitials(userInfo.fullName)}
                                            </div>
                                        )}
                                    </div>

                                    {/* Name + business */}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                                            {userInfo.fullName}
                                        </p>
                                        <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                                            @{username}
                                        </p>
                                    </div>

                                    {/* Tenant badge */}
                                    <div
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl flex-shrink-0"
                                        style={{
                                            background: 'rgba(var(--color-primary-rgb, 124 45 16) / 0.08)',
                                            border: '1px solid rgba(var(--color-primary-rgb, 124 45 16) / 0.18)',
                                        }}
                                    >
                                        {userInfo.businessLogoUrl ? (
                                            <img src={userInfo.businessLogoUrl} alt="" className="w-4 h-4 rounded object-contain" />
                                        ) : (
                                            <Building2 size={12} style={{ color: 'var(--color-primary)' }} />
                                        )}
                                        <span className="text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>
                                            {userInfo.businessName}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* "Not you?" prompt */}
                            <p className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>
                                Not you?{' '}
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="font-semibold underline underline-offset-2 transition-colors"
                                    style={{ color: 'var(--color-primary)' }}
                                >
                                    Go back
                                </button>
                            </p>

                            <form onSubmit={handleSignIn} className="space-y-4">
                                {/* Password */}
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label htmlFor="login-password" className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Password</label>
                                        <Link to="/forgot-password" className="text-xs transition-colors hover:underline" style={{ color: 'var(--color-primary)' }}>
                                            Forgot password?
                                        </Link>
                                    </div>
                                    <div className="relative">
                                        <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                                        <input
                                            id="login-password"
                                            type={showPass ? 'text' : 'password'}
                                            autoComplete="current-password"
                                            placeholder="••••••••"
                                            value={password}
                                            autoFocus={step === 2}
                                            onChange={(e) => { setPassword(e.target.value); setStep2Error(''); }}
                                            className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none transition-all"
                                            style={{
                                                background: 'var(--surface-raised)',
                                                border: '1px solid var(--surface-border)',
                                                color: 'var(--text-primary)',
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPass(!showPass)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2"
                                            style={{ color: 'var(--text-muted)' }}
                                        >
                                            {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                                        </button>
                                    </div>
                                </div>

                                {step2Error && (
                                    <p className="text-xs px-3 py-2 rounded-lg" style={{ color: 'var(--color-error)', background: 'rgba(239,68,68,0.08)' }}>
                                        {step2Error}
                                    </p>
                                )}

                                {passwordTooShort && !step2Error && (
                                    <p className="text-xs px-3 py-2 rounded-lg" style={{ color: 'var(--text-muted)' }}>
                                        Password must be at least 8 characters.
                                    </p>
                                )}

                                {/* Cloudflare Turnstile — moved here from step 1 so it runs right before sign-in */}
                                <div className="flex justify-center">
                                    <Turnstile
                                        key={`login-turnstile-step2-${step}`}
                                        ref={captchaRef}
                                        siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'}
                                        onSuccess={(token) => {
                                            setCaptchaToken(token);
                                            setStep2Error('');
                                        }}
                                        onExpire={() => setCaptchaToken('')}
                                        onError={() => {
                                            setCaptchaToken('');
                                            setStep2Error('CAPTCHA verification failed. Please retry.');
                                            captchaRef.current?.reset();
                                        }}
                                        onTimeout={() => {
                                            setCaptchaToken('');
                                            setStep2Error('CAPTCHA timed out. Please complete it again.');
                                        }}
                                        options={{ theme: 'dark' }}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loginLoading || password.length < 8 || !captchaToken}
                                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white transition-all duration-200 active:scale-98 disabled:opacity-60 disabled:cursor-not-allowed"
                                    style={{ background: 'var(--color-primary)' }}
                                >
                                    {loginLoading ? (
                                        <>
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
                                            <span>Signing in…</span>
                                        </>
                                    ) : (
                                        <>
                                            Sign In
                                            <ArrowRight size={16} />
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};
