// ─── UI Primitives V2 ─────────────────────────────────────────────────────
// Full light/dark aware component library.

import { useState, useEffect, useRef } from 'react';
import { X, Check, AlertTriangle, Info, Shield, ChevronUp, TrendingUp, TrendingDown } from 'lucide-react';
import { useAlertStore } from '../../store/useAlertStore';
import { clsx } from 'clsx';

// ─── BADGE ────────────────────────────────────────────────────────────────
export const Badge = ({ variant = 'default', size = 'sm', children, className }) => (
    <span className={clsx('badge', `badge-${variant}`, size === 'xs' ? 'badge-xs' : size === 'md' ? 'badge-md' : 'badge-sm', className)}>
        {children}
    </span>
);

// ─── BUTTON ───────────────────────────────────────────────────────────────
export const Button = ({
    variant = 'outline', size = 'md', children, leftIcon, rightIcon,
    fullWidth, disabled, onClick, className, type = 'button', id,
}) => (
    <button
        type={type}
        id={id}
        disabled={disabled}
        onClick={onClick}
        className={clsx(
            'btn', `btn-${variant}`, `btn-${size}`,
            fullWidth && 'w-full',
            className
        )}
    >
        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        {children}
        {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
    </button>
);

// ─── CARD ─────────────────────────────────────────────────────────────────
export const Card = ({ children, className, hover, onClick, padding = true }) => (
    <div
        onClick={onClick}
        className={clsx('card', hover && 'card-hover cursor-pointer', padding && 'p-5', className)}
    >
        {children}
    </div>
);

// ─── INPUT ────────────────────────────────────────────────────────────────
export const Input = ({
    label, error, hint, id, required, className,
    leftIcon, rightIcon, ...props
}) => {
    const inputId = id ?? `input-${label?.replace(/\s+/g, '-').toLowerCase()}`;
    return (
        <div className="flex flex-col gap-1.5 w-full">
            {label && (
                <label htmlFor={inputId} className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {label}{required && <span className="text-red-400 ml-0.5">*</span>}
                </label>
            )}
            <div className="relative">
                {leftIcon && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                        {leftIcon}
                    </span>
                )}
                <input
                    id={inputId}
                    className={clsx(
                        'input-base',
                        leftIcon && 'pl-9',
                        rightIcon && 'pr-9',
                        error && 'border-red-500 focus:ring-red-500/20',
                        className
                    )}
                    {...props}
                />
                {rightIcon && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                        {rightIcon}
                    </span>
                )}
            </div>
            {error && <p className="text-xs text-red-400 flex items-center gap-1"><AlertTriangle size={11} />{error}</p>}
            {hint && !error && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{hint}</p>}
        </div>
    );
};

// ─── TEXTAREA ─────────────────────────────────────────────────────────────
export const Textarea = ({ label, error, rows = 3, className, ...props }) => (
    <div className="flex flex-col gap-1.5 w-full">
        {label && <label className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</label>}
        <textarea
            rows={rows}
            className={clsx('input-base resize-none', error && 'border-red-500', className)}
            {...props}
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
);

// ─── SELECT ───────────────────────────────────────────────────────────────
export const Select = ({ label, error, children, className, value, onChange, ...props }) => (
    <div className="flex flex-col gap-1.5 w-full">
        {label && <label className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</label>}
        <select
            value={value}
            onChange={onChange}
            className={clsx('input-base cursor-pointer', className)}
            {...props}
        >
            {children}
        </select>
        {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
);

// ─── TOGGLE ───────────────────────────────────────────────────────────────
export const Toggle = ({ checked, onChange, label, size = 'md' }) => {
    const sizeCls = size === 'sm' ? 'w-9 h-5' : 'w-11 h-6';
    const thumbCls = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5';
    const translateCls = size === 'sm' ? 'translate-x-4' : 'translate-x-5';
    return (
        <label className="flex items-center gap-2.5 cursor-pointer">
            <div
                onClick={() => onChange(!checked)}
                className={clsx('relative rounded-full transition-all duration-200 flex-shrink-0', sizeCls)}
                style={{ background: checked ? 'var(--color-primary)' : 'var(--surface-overlay)' }}
            >
                <div className={clsx(
                    'absolute top-0.5 left-0.5 bg-white rounded-full shadow transition-transform duration-200',
                    size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5',
                    checked ? translateCls : 'translate-x-0'
                )} />
            </div>
            {label && <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>}
        </label>
    );
};

// ─── AVATAR ───────────────────────────────────────────────────────────────
export const Avatar = ({ name, src, size = 'md', className }) => {
    const initials = name?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() ?? '?';
    const sizeCls = { xs: 'w-6 h-6 text-xs', sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-lg' };
    if (src) return <img src={src} alt={name} className={clsx(sizeCls[size], 'rounded-full object-cover border border-[var(--surface-border)]', className)} />;
    return (
        <div className={clsx('brand-gradient rounded-full flex items-center justify-center font-bold text-white flex-shrink-0', sizeCls[size], className)}>
            {initials}
        </div>
    );
};

// ─── SPINNER ──────────────────────────────────────────────────────────────
export const Spinner = ({ size = 'md', className }) => {
    const s = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
    return (
        <div className={clsx('border-2 border-t-transparent rounded-full animate-spin', s[size], className)}
            style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
    );
};

// ─── MODAL ────────────────────────────────────────────────────────────────
export const Modal = ({ isOpen, onClose, title, children, size = 'md', hideHeader = false }) => {
    useEffect(() => {
        if (isOpen) document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    if (!isOpen) return null;

    const sizeCls = { sm: 'modal-sm', md: 'modal-md', lg: 'modal-lg', xl: 'modal-xl' };

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div
                className={clsx('modal-panel scale-in', sizeCls[size])}
                onClick={(e) => e.stopPropagation()}
            >
                {!hideHeader && (
                    <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--surface-border)' }}>
                        <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h2>
                        <button onClick={onClose} className="p-1.5 rounded-lg hover:opacity-70 transition-opacity" style={{ color: 'var(--text-muted)' }}>
                            <X size={18} />
                        </button>
                    </div>
                )}
                {children}
            </div>
        </div>
    );
};

// ─── CONFIRM MODAL ────────────────────────────────────────────────────────
export const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false }) => (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
        <div className="p-5 space-y-4">
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{message}</p>
            <div className="flex gap-3">
                <Button variant="ghost" size="md" onClick={onClose} className="flex-1">Cancel</Button>
                <Button variant={danger ? 'danger' : 'brand'} size="md" onClick={() => { onConfirm(); onClose(); }} className="flex-1">
                    {confirmLabel}
                </Button>
            </div>
        </div>
    </Modal>
);

// ─── STAT CARD ────────────────────────────────────────────────────────────
const statColors = {
    primary: { bg: 'color-mix(in srgb, var(--color-primary) 10%, transparent)', icon: 'var(--color-primary)' },
    success: { bg: 'rgba(34,197,94,0.1)', icon: '#22c55e' },
    warning: { bg: 'rgba(245,158,11,0.1)', icon: '#f59e0b' },
    error: { bg: 'rgba(239,68,68,0.1)', icon: '#ef4444' },
    info: { bg: 'rgba(59,130,246,0.1)', icon: '#3b82f6' },
    purple: { bg: 'rgba(124,58,237,0.1)', icon: '#a78bfa' },
};

export const StatCard = ({ label, value, icon, trend, trendLabel, color = 'primary', className }) => {
    const colors = statColors[color] ?? statColors.primary;
    const trendUp = trend > 0;
    return (
        <div className={clsx('stat-card', className)}>
            <div className="flex items-start justify-between mb-3">
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{label}</p>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: colors.bg, color: colors.icon }}>
                    {icon}
                </div>
            </div>
            <p className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>{value}</p>
            {trend !== undefined && (
                <div className="flex items-center gap-1 mt-1.5">
                    {trendUp ? <TrendingUp size={12} className="text-emerald-400" /> : <TrendingDown size={12} className="text-red-400" />}
                    <span className={clsx('text-xs font-bold', trendUp ? 'text-emerald-400' : 'text-red-400')}>
                        {trendUp ? '+' : ''}{trend}%
                    </span>
                    {trendLabel && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{trendLabel}</span>}
                </div>
            )}
        </div>
    );
};

// ─── EMPTY STATE ──────────────────────────────────────────────────────────
export const EmptyState = ({ icon, title, description, action }) => (
    <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
        <div className="text-4xl mb-3">{icon}</div>
        <h3 className="font-bold text-base mb-1" style={{ color: 'var(--text-primary)' }}>{title}</h3>
        {description && <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>{description}</p>}
        {action}
    </div>
);

// ─── SECTION HEADER ───────────────────────────────────────────────────────
export const SectionHeader = ({ title, subtitle, actions, className }) => (
    <div className={clsx('flex items-start justify-between gap-4 flex-wrap', className)}>
        <div>
            <h1 className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>{title}</h1>
            {subtitle && <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
        </div>
        {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
    </div>
);

// ─── TAB BAR ─────────────────────────────────────────────────────────────
export const TabBar = ({ tabs, active, onChange, mobileDropdown = false }) => (
    <div>
        {/* Mobile dropdown — only shown when mobileDropdown=true on small screens */}
        {mobileDropdown && (
            <div className="sm:hidden">
                <select
                    value={active}
                    onChange={e => onChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-sm font-semibold outline-none"
                    style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
                >
                    {tabs.map(({ id, label, short }) => (
                        <option key={id} value={id}>{short || label}</option>
                    ))}
                </select>
            </div>
        )}
        {/* Horizontal tab row — always shown, or hidden on small screens when mobileDropdown=true */}
        <div className={clsx('flex gap-1 border-b', mobileDropdown && 'hidden sm:flex')} style={{ borderColor: 'var(--surface-border)' }}>
            {tabs.map(({ id, label, icon: Icon, badge }) => (
                <button
                    key={id}
                    onClick={() => onChange(id)}
                    className={clsx(
                        'flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors whitespace-nowrap',
                        active === id
                            ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                            : 'border-transparent hover:text-[var(--text-primary)]'
                    )}
                    style={{ color: active !== id ? 'var(--text-muted)' : undefined }}
                >
                    {Icon && <Icon size={14} />}
                    {label}
                    {badge !== undefined && (
                        <span className={clsx('px-1.5 py-0.5 rounded-full text-xs font-bold', active === id ? 'badge-primary' : 'badge-default')}>
                            {badge}
                        </span>
                    )}
                </button>
            ))}
        </div>
    </div>
);

// ─── ALERT BANNER ─────────────────────────────────────────────────────────
export const AlertBanner = ({ type = 'info', title, message, onDismiss, actions }) => {
    const configs = {
        success: { border: 'var(--color-success)', bg: 'rgba(34,197,94,0.08)', icon: <Check size={16} className="text-emerald-400" />, text: '#4ade80' },
        warning: { border: 'var(--color-warning)', bg: 'rgba(245,158,11,0.08)', icon: <AlertTriangle size={16} className="text-amber-400" />, text: '#fbbf24' },
        error: { border: 'var(--color-error)', bg: 'rgba(239,68,68,0.08)', icon: <AlertTriangle size={16} className="text-red-400" />, text: '#f87171' },
        info: { border: 'var(--color-info)', bg: 'rgba(59,130,246,0.08)', icon: <Info size={16} className="text-blue-400" />, text: '#60a5fa' },
        security: { border: '#a855f7', bg: 'rgba(168,85,247,0.08)', icon: <Shield size={16} className="text-purple-400" />, text: '#a78bfa' },
    };
    const cfg = configs[type];
    return (
        <div className="flex items-start gap-3 rounded-xl px-4 py-3 border" style={{ background: cfg.bg, borderColor: cfg.border + '40' }}>
            <span className="flex-shrink-0 mt-0.5">{cfg.icon}</span>
            <div className="flex-1 min-w-0">
                {title && <p className="text-sm font-semibold" style={{ color: cfg.text }}>{title}</p>}
                {message && <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{message}</p>}
                {actions && <div className="flex gap-2 mt-2">{actions}</div>}
            </div>
            {onDismiss && (
                <button onClick={onDismiss} className="flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                    <X size={14} />
                </button>
            )}
        </div>
    );
};

// ─── TOAST CONTAINER ──────────────────────────────────────────────────────
export const ToastContainer = () => {
    const { toasts, dismissToast } = useAlertStore();
    const icons = {
        success: <Check size={16} className="text-emerald-400 flex-shrink-0" />,
        error: <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />,
        warning: <AlertTriangle size={16} className="text-amber-400 flex-shrink-0" />,
        info: <Info size={16} className="text-blue-400 flex-shrink-0" />,
        security: <Shield size={16} className="text-purple-400 flex-shrink-0" />,
    };
    return (
        <div className="toast-container">
            {toasts.map((t) => (
                <div key={t.id} className={clsx('toast', `toast-${t.type}`)}>
                    {icons[t.type]}
                    <div className="flex-1 min-w-0">
                        {t.title && <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{t.title}</p>}
                        {t.message && <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{t.message}</p>}
                    </div>
                    <button onClick={() => dismissToast(t.id)} className="flex-shrink-0 opacity-40 hover:opacity-70 transition-opacity" style={{ color: 'var(--text-primary)' }}>
                        <X size={14} />
                    </button>
                </div>
            ))}
        </div>
    );
};

// ─── SEARCH INPUT ─────────────────────────────────────────────────────────
export const SearchInput = ({ value, onChange, placeholder = 'Search...', className }) => (
    <div className={clsx('relative', className)}>
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
            className="input-base pl-9"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
        />
    </div>
);

// ─── SKELETON ─────────────────────────────────────────────────────────────
export const Skeleton = ({ className, width, height }) => (
    <div
        className={clsx('animate-pulse rounded-lg', className)}
        style={{ background: 'var(--surface-overlay)', width, height: height ?? 16 }}
    />
);

// ─── STAT MINI ────────────────────────────────────────────────────────────
export const StatMini = ({ label, value, color }) => (
    <div className="flex flex-col">
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
        <p className="text-lg font-black mt-0.5" style={{ color: color ?? 'var(--text-primary)' }}>{value}</p>
    </div>
);
