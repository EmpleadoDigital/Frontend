import { useQuery } from '@tanstack/react-query';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { tenantApi } from '@/modules/tenant/services/tenant.api';
import { MobileNav } from '@/shared/layout/MobileNav';
import { getNavItems } from '@/shared/layout/nav-items';
import { SidebarNav } from '@/shared/layout/SidebarNav';
import { TenantHeader } from '@/shared/layout/TenantHeader';

export function AppLayout({
  notificationSlot,
  upgradeModalSlot,
  escalationsCount = 0,
  planName = 'Gratis',
}: {
  notificationSlot?: React.ReactNode;
  upgradeModalSlot?: React.ReactNode;
  escalationsCount?: number;
  planName?: string;
}) {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const profileQuery = useQuery({
    queryKey: ['tenant', 'profile'],
    queryFn: tenantApi.getProfile,
    enabled: Boolean(user?.tenantId),
    retry: false,
  });

  const navItems = getNavItems(user?.role ?? 'OWNER', {
    customerLabel: profileQuery.data?.customerLabel,
    resourceLabel: profileQuery.data?.resourceLabel,
  });

  return (
    <div className="min-h-screen overflow-x-hidden text-[#2B2D31]">
      <SidebarNav items={navItems} escalationsCount={escalationsCount} />

      <div className="lg:pl-64 flex min-h-screen min-w-0 flex-col">
        <TenantHeader
          profile={profileQuery.data}
          planName={planName}
          escalationsCount={escalationsCount}
          notificationSlot={notificationSlot}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 w-full space-y-5">
          {profileQuery.data?.onboardingCompleted === false &&
            location.pathname !== '/onboarding' && (
              <div className="animate-ed-fade-up flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#FFC93C] bg-[#FFC93C]/20 px-4 py-3 text-xs text-[#2B2D31] shadow-xs">
                <div className="flex items-center gap-2 font-medium">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#2B2D31]" />
                  <span>
                    Completa la configuracion inicial para crear tu primer
                    colaborador y servicio.
                  </span>
                </div>
                <Link
                  to="/onboarding"
                  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#2B2D31] px-3.5 py-1.5 font-semibold text-[#FFC93C] transition-transform hover:-translate-y-0.5 hover:bg-[#212326]"
                >
                  Completar Onboarding
                </Link>
              </div>
            )}
          <div key={location.pathname} className="animate-ed-fade-up">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileNav items={navItems} escalationsCount={escalationsCount} />
      {upgradeModalSlot}
    </div>
  );
}
