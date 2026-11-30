import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/core/auth/auth.store';
import type { UserRole } from '@/core/auth/auth.types';

export function ProtectedRoute() {
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  if (!isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9]">
        <div className="flex items-center gap-3 rounded-2xl border border-[#D9DADC] bg-white px-5 py-3.5 shadow-sm">
          <span className="h-3 w-3 animate-pulse rounded-full bg-[#FFC93C]" />
          <span className="text-sm font-medium text-[#2B2D31]">
            Restaurando sesion segura...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export function RoleGuard({ allowedRoles }: { allowedRoles: UserRole[] }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/copilot" replace />;
  }
  return <Outlet />;
}
