// ─── Side Panel ───────────────────────────────────────────────────────────
// Slide-in side panel for detail views (audit logs, etc.)

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

export const SidePanel = ({ isOpen, onClose, title, children, width = 'w-full sm:w-[420px]' }) => {
    useEffect(() => {
        const handle = (e) => { if (e.key === 'Escape') onClose?.(); };
        if (isOpen) document.addEventListener('keydown', handle);
        return () => document.removeEventListener('keydown', handle);
    }, [isOpen, onClose]);

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 transition-opacity"
                    style={{ background: 'rgba(0,0,0,0.5)' }}
                    onClick={onClose}
                />
            )}

            <div
                className={clsx(
                    'fixed top-0 right-0 h-full z-50 flex flex-col transition-transform duration-300 shadow-2xl',
                    width,
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                )}
                style={{ background: 'var(--surface-base)', borderLeft: '1px solid var(--surface-border)' }}
            >
                <div
                    className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0"
                    style={{ borderColor: 'var(--surface-border)' }}
                >
                    <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{title}</h3>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg transition-opacity hover:opacity-70"
                        style={{ color: 'var(--text-muted)' }}
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                    {children}
                </div>
            </div>
        </>
    );
};
