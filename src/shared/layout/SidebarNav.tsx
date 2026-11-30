import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { authApi } from '@/modules/auth/services/auth.api';
import { cn } from '@/shared/lib/utils';
import type { NavItem } from '@/shared/layout/nav-items';

interface SidebarNavProps {
  items: NavItem[];
  escalationsCount?: number;
}

export function SidebarNav({ items, escalationsCount = 0 }: SidebarNavProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const clearSession = useAuthStore((s) => s.clearSession);

  const handleLogout = async () => {
    try {
      await authApi.logout(refreshToken);
    } catch {
      // ignore network error on logout
    } finally {
      clearSession();
      navigate('/login', { replace: true });
    }
  };

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-gradient-to-b from-[#2B2D31] to-[#212327] text-white border-r border-white/10 shadow-xl">
      <div className="flex h-16 items-center gap-3 px-5 border-b border-white/10">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFC93C] text-[#2B2D31] font-extrabold text-sm shadow-[0_2px_10px_rgba(255,201,60,0.4)]">
          ED
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight">
            Empleado Digital
          </p>
          <p className="truncate text-[11px] text-[#D9DADC]/65">
            Panel Operativo
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isInbox = item.to === '/inbox';
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-[#FFC93C] text-[#2B2D31] font-semibold shadow-[0_4px_14px_rgba(255,201,60,0.3)] translate-x-0.5'
                    : item.highlight
                      ? 'bg-[#FFC93C]/12 text-[#FFC93C] hover:bg-[#FFC93C]/22 border border-[#FFC93C]/25'
                      : 'text-[#D9DADC] hover:bg-white/8 hover:text-white hover:translate-x-0.5',
                )
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                <span className="truncate">{item.label}</span>
              </span>
              {isInbox && escalationsCount > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">
                  {escalationsCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3.5">
        <div className="mb-2.5 px-2">
          <p className="truncate text-xs font-semibold text-white">
            {user?.fullName}
          </p>
          <p className="truncate text-[11px] text-[#D9DADC]/65">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#D9DADC] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesion
        </button>
      </div>
    </aside>
  );
}
