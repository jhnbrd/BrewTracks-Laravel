// ─── Time In / Out ─────────────────────────────────────────────────────────
// PIN-based clock in/out kiosk. Public page — no JWT required.
// Routes: /timeinout  |  /time-in-out

import { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, LogIn, LogOut, Delete } from 'lucide-react';
import { useClockInByPin, useClockOutByPin } from '../../hooks/useApi';

const PIN_LENGTH = 4;

const PinDot = ({ filled }) => (
    <div
        className="w-4 h-4 rounded-full border-2 transition-all"
        style={{
            background: filled ? 'var(--color-primary)' : 'transparent',
            borderColor: filled ? 'var(--color-primary)' : 'var(--surface-border)',
            transform: filled ? 'scale(1.1)' : 'scale(1)',
        }}
    />
);

const NUMPAD = [1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, '⌫'];

export const TimeInOut = () => {
    // step: 'action' → 'pin' → 'result'
    const [step, setStep] = useState('action');
    const [action, setAction] = useState(null); // 'in' | 'out'
    const [pin, setPin] = useState('');
    const [resultData, setResultData] = useState(null); // shift from API
    const [errorMsg, setErrorMsg] = useState('');

    // Live clock
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(id);
    }, []);

    const clockInMut  = useClockInByPin();
    const clockOutMut = useClockOutByPin();
    const isPending   = clockInMut.isPending || clockOutMut.isPending;

    const timeStr = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = now.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const handleAction = (a) => {
        setAction(a);
        setPin('');
        setErrorMsg('');
        setStep('pin');
    };

    const handleDigit = async (d) => {
        if (isPending) return;
        if (d === '⌫') { setPin((p) => p.slice(0, -1)); return; }
        if (d === null) return;
        const next = pin + String(d);
        setPin(next);
        if (next.length < PIN_LENGTH) return;

        // Auto-submit when 4 digits entered
        try {
            setErrorMsg('');
            const payload = { Pin: next };
            const shift = action === 'in'
                ? await clockInMut.mutateAsync(payload)
                : await clockOutMut.mutateAsync(payload);
            setResultData(shift);
            setStep('result');
        } catch (err) {
            const msg = err?.response?.data?.message
                ?? err?.response?.data?.error
                ?? (err?.response?.status === 401 ? 'Incorrect PIN. Please try again.' : 'Clock action failed. Try again.');
            setErrorMsg(msg);
            setPin('');
        }
    };

    const handleReset = () => {
        setStep('action');
        setAction(null);
        setPin('');
        setResultData(null);
        setErrorMsg('');
    };

    return (
        <div
            className="min-h-screen flex flex-col items-center justify-center px-4 py-8"
            style={{ background: 'var(--surface-bg)' }}
        >
            {/* Live clock */}
            <div className="text-center mb-8">
                <div className="flex items-center gap-2 justify-center mb-1">
                    <Clock size={22} style={{ color: 'var(--color-primary)' }} />
                    <span className="text-4xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--text-primary)' }}>
                        {timeStr}
                    </span>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{dateStr}</p>
                <p className="font-bold text-lg mt-2" style={{ color: 'var(--color-primary)' }}>BrewTracks</p>
            </div>

            <div
                className="w-full max-w-sm rounded-2xl shadow-2xl p-6"
                style={{ background: 'var(--surface-base)', border: '1px solid var(--surface-border)' }}
            >
                {/* Step 1 — Choose action */}
                {step === 'action' && (
                    <>
                        <h2 className="font-bold text-base mb-5 text-center" style={{ color: 'var(--text-primary)' }}>
                            What would you like to do?
                        </h2>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => handleAction('in')}
                                className="flex flex-col items-center gap-2 py-6 rounded-xl font-bold text-sm text-white transition-opacity hover:opacity-80 active:scale-95"
                                style={{ background: 'var(--color-success, #10b981)' }}
                            >
                                <LogIn size={24} />
                                Clock In
                            </button>
                            <button
                                onClick={() => handleAction('out')}
                                className="flex flex-col items-center gap-2 py-6 rounded-xl font-bold text-sm transition-opacity hover:opacity-80 active:scale-95"
                                style={{ background: 'var(--surface-raised)', color: 'var(--text-primary)', border: '1px solid var(--surface-border)' }}
                            >
                                <LogOut size={24} />
                                Clock Out
                            </button>
                        </div>
                    </>
                )}

                {/* Step 2 — PIN entry */}
                {step === 'pin' && (
                    <>
                        <div className="text-center mb-5">
                            <p className="font-bold text-lg mb-0.5" style={{ color: action === 'in' ? 'var(--color-success, #10b981)' : 'var(--text-primary)' }}>
                                {action === 'in' ? 'Clocking In' : 'Clocking Out'}
                            </p>
                            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Enter your 4-digit PIN</p>
                        </div>

                        {/* PIN dots */}
                        <div className="flex justify-center gap-4 mb-5">
                            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                                <PinDot key={i} filled={i < pin.length} />
                            ))}
                        </div>

                        {/* Error */}
                        {errorMsg && (
                            <p className="text-center text-xs font-semibold mb-4" style={{ color: 'var(--color-error, #ef4444)' }}>
                                {errorMsg}
                            </p>
                        )}

                        {/* Numpad */}
                        <div className="grid grid-cols-3 gap-2">
                            {NUMPAD.map((d, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleDigit(d)}
                                    disabled={isPending || d === null}
                                    className="py-3.5 rounded-xl text-lg font-bold transition-all active:scale-95 disabled:opacity-30"
                                    style={{
                                        background: d === null ? 'transparent' : 'var(--surface-raised)',
                                        color: d === '⌫' ? 'var(--color-error, #ef4444)' : 'var(--text-primary)',
                                        cursor: d === null ? 'default' : 'pointer',
                                        border: d === null ? 'none' : '1px solid var(--surface-border)',
                                    }}
                                >
                                    {d === '⌫' ? <Delete size={18} className="mx-auto" /> : d}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={handleReset}
                            className="mt-5 w-full text-center text-xs"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            ← Go back
                        </button>
                    </>
                )}

                {/* Step 3 — Result */}
                {step === 'result' && (
                    <div className="text-center py-4">
                        <CheckCircle size={52} className="mx-auto mb-3" style={{ color: 'var(--color-success, #10b981)' }} />
                        <p className="font-bold text-xl mb-1" style={{ color: 'var(--text-primary)' }}>
                            {action === 'in' ? 'Clocked In!' : 'Clocked Out!'}
                        </p>
                        {resultData && (
                            <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
                                {resultData.employeeName ?? resultData.fullName ?? resultData.employee?.fullName ?? ''}
                            </p>
                        )}
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{timeStr}</p>
                        <button
                            onClick={handleReset}
                            className="mt-6 px-8 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-80"
                            style={{ background: 'var(--color-primary)' }}
                        >
                            Done
                        </button>
                    </div>
                )}
            </div>

            <p className="text-xs mt-6" style={{ color: 'var(--text-muted)' }}>
                BrewTracks v5 — Time &amp; Attendance
            </p>
        </div>
    );
};
