import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useNotificationsStore } from '@/core/realtime/notifications.store';
import { Button } from '@/shared/ui/Button';

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const items = useNotificationsStore((s) => s.items);
  const markAllRead = useNotificationsStore((s) => s.markAllRead);
  const unreadCount = items.filter((i) => !i.read).length;

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="icon"
        aria-label="Notificaciones"
        onClick={() => setOpen((prev) => !prev)}
        className="relative"
      >
        <Bell className="h-4 w-4 text-[#2B2D31]" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FFC93C] px-1 text-[10px] font-bold text-[#2B2D31] border border-[#2B2D31]">
            {unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-[#D9DADC] bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between bg-[#2B2D31] px-4 py-3 text-white">
              <span className="text-xs font-bold uppercase tracking-wide">
                Notificaciones en vivo
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FFC93C] hover:underline cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Marcar leidas
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-[#D9DADC]/60">
              {items.length === 0 ? (
                <p className="p-6 text-center text-xs text-[#2B2D31]/60">
                  Sin notificaciones recientes.
                </p>
              ) : (
                items.map((n) => (
                  <Link
                    key={n.id}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3 hover:bg-[#F6F7F9] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#2B2D31]">
                        {n.title}
                      </p>
                      {!n.read && (
                        <span className="h-2 w-2 rounded-full bg-[#FFC93C]" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#2B2D31]/70">
                      {n.description}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
