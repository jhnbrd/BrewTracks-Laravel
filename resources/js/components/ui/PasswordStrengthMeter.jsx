// ─── Password Strength Meter ──────────────────────────────────────────────
// Displays a color-coded strength bar and live requirements checklist.

import { Check, Circle } from 'lucide-react';

const CHECKS = [
    { label: 'At least 8 characters', test: (p) => p.length >= 8 },
    { label: 'Uppercase letter (A–Z)', test: (p) => /[A-Z]/.test(p) },
    { label: 'Lowercase letter (a–z)', test: (p) => /[a-z]/.test(p) },
    { label: 'Number (0–9)', test: (p) => /[0-9]/.test(p) },
    { label: 'Special character (!@#$…)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const BAR_COLORS = ['#e5e7eb', '#ef4444', '#f59e0b', '#22c55e', '#10b981', '#10b981'];
const LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];

function getScore(password) {
    return CHECKS.filter(c => c.test(password)).length;
}

export function PasswordStrengthMeter({ password }) {
    if (!password) return null;

    const score = getScore(password);
    const filled = Math.max(1, score); // at least 1 bar visible when typing
    const color = BAR_COLORS[score] ?? '#e5e7eb';
    const label = LABELS[score] ?? '';

    return (
        <div className="mt-2 space-y-2">
            {/* Strength bar */}
            <div className="flex gap-1 h-1.5">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div
                        key={i}
                        className="flex-1 rounded-full transition-all duration-300"
                        style={{ background: i < filled ? color : '#e5e7eb' }}
                    />
                ))}
            </div>
            {/* Label */}
            <p className="text-xs font-medium" style={{ color }}>
                {label}
            </p>
            {/* Requirements checklist */}
            <ul className="space-y-0.5">
                {CHECKS.map((c) => {
                    const ok = c.test(password);
                    return (
                        <li key={c.label} className="flex items-center gap-1.5 text-xs"
                            style={{ color: ok ? '#22c55e' : 'var(--text-muted)' }}>
                            {ok ? <Check size={12} /> : <Circle size={12} />}
                            {c.label}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
