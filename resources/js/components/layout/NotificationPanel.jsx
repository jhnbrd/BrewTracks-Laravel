// ─── Notification Panel ───────────────────────────────────────────────────

import { useNotificationStore } from '../../store/useNotificationStore';
import { clsx } from 'clsx';
import { AlertTriangle, Bell, Info, CheckCircle2, X } from 'lucide-react';
import { Button } from '../ui/index';

const TYPE_ICON = {
  low_stock: <AlertTriangle size={14} className="text-yellow-400" />,
  system:    <Info size={14} className="text-sky-400" />,
  order:     <CheckCircle2 size={14} className="text-[var(--color-primary)]" />,
};

export const NotificationPanel = ({ onClose }) => {
  const { notifications, markRead, markAllRead } = useNotificationStore();

  return (
    <div className="absolute right-0 top-12 w-80 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl z-50 animate-fade-in-up overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-[var(--color-primary)]" />
          <span className="text-sm font-bold text-white">Notifications</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={markAllRead}
            className="text-xs text-slate-400 hover:text-[var(--color-primary)] transition-colors"
          >
            Mark all read
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">No notifications</div>
        ) : (
          notifications.map((notif) => (
            <button
              key={notif.id}
              onClick={() => markRead(notif.id)}
              className={clsx(
                'w-full text-left px-4 py-3 border-b border-slate-700/50 hover:bg-slate-700/40 transition-colors',
                !notif.read && 'bg-slate-700/20'
              )}
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex-shrink-0">{TYPE_ICON[notif.type]}</span>
                <div className="flex-1 min-w-0">
                  <p className={clsx('text-xs font-semibold truncate', notif.read ? 'text-slate-400' : 'text-white')}>
                    {notif.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{notif.message}</p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-xs text-slate-600">{notif.time}</span>
                  {!notif.read && (
                    <span className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
                  )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
