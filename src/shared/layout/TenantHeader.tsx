import { Link } from 'react-router-dom';
import { AlertCircle, CalendarCheck, MessageCircle, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import type { TenantProfile } from '@/modules/tenant/services/tenant.api';
import { Badge } from '@/shared/ui/Badge';

interface TenantHeaderProps {
  profile?: TenantProfile;
  planName?: string;
  escalationsCount?: number;
  notificationSlot?: React.ReactNode;
}

export function TenantHeader({
  profile,
  planName = 'Gratis',
  escalationsCount = 0,
  notificationSlot,
}: TenantHeaderProps) {
  const user = useAuthStore((s) => s.user);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#D9DADC]/80 bg-white/85 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2B2D31] text-[#FFC93C] font-extrabold text-xs lg:hidden">
          ED
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm sm:text-base font-bold text-[#2B2D31]">
              {profile?.name || 'Mi Negocio'}
            </h2>
            <Badge variant="brand">{planName}</Badge>
          </div>
          <p className="hidden sm:block truncate text-[11px] text-[#2B2D31]/60">
            {profile?.addressText || 'Configura tu perfil y canales'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {escalationsCount > 0 && (
          <Link to="/inbox?escalated=true">
            <Badge variant="danger" className="cursor-pointer">
              <AlertCircle className="h-3 w-3" />
              {escalationsCount} escaladas
            </Badge>
          </Link>
        )}

        <div className="hidden md:flex items-center gap-1.5">
          <Badge
            variant={
              profile?.integrations?.whatsappConnected ? 'success' : 'outline'
            }
          >
            <MessageCircle className="h-3 w-3" />
            WhatsApp
          </Badge>
          <Badge
            variant={
              profile?.integrations?.googleCalendarConnected
                ? 'success'
                : 'outline'
            }
          >
            <CalendarCheck className="h-3 w-3" />
            Calendar
          </Badge>
          <Link to="/settings/security">
            <Badge variant={user?.twoFactorEnabled ? 'success' : 'warning'}>
              <ShieldCheck className="h-3 w-3" />
              {user?.twoFactorEnabled ? '2FA Activo' : '2FA Pendiente'}
            </Badge>
          </Link>
        </div>

        {notificationSlot}
      </div>
    </header>
  );
}
