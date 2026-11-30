import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/core/auth/auth.store';
import { plansApi } from '@/modules/billing/services/plans.api';

export function usePlanAccess() {
  const user = useAuthStore((s) => s.user);

  const usageQuery = useQuery({
    queryKey: ['plans-usage'],
    queryFn: plansApi.getTenantUsage,
    enabled: Boolean(user?.tenantId),
    retry: false,
  });

  const hasFeature = (featureKey: string): boolean => {
    if (!usageQuery.data) return false;
    return Boolean(usageQuery.data.features?.[featureKey]);
  };

  return {
    usage: usageQuery.data,
    isLoading: usageQuery.isLoading,
    planCode: usageQuery.data?.plan.code ?? 'FREE',
    planName: usageQuery.data?.plan.name ?? 'Gratis',
    hasFeature,
  };
}
