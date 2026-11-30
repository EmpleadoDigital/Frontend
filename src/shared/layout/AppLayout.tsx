import { useQuery } from '@tanstack/react-query';
import { Outlet } from 'react-router-dom';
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
    <div className="min-h-screen bg-[#F6F7F9] text-[#2B2D31]">
      <SidebarNav items={navItems} escalationsCount={escalationsCount} />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        <TenantHeader
          profile={profileQuery.data}
          planName={planName}
          escalationsCount={escalationsCount}
          notificationSlot={notificationSlot}
        />

        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <MobileNav items={navItems} escalationsCount={escalationsCount} />
      {upgradeModalSlot}
    </div>
  );
}
