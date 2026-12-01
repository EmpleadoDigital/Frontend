import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/modules/admin/services/admin.api';
import type {
  AdminTenantsFilters,
  SecurityAuditLogsFilters,
  UpdateAdminTenantPayload,
} from '@/modules/admin/types/admin.types';

export const ADMIN_QUERY_KEYS = {
  metrics: ['admin', 'metrics'] as const,
  tenants: (filters: AdminTenantsFilters) => ['admin', 'tenants', filters] as const,
  securityLogs: (filters: SecurityAuditLogsFilters) =>
    ['admin', 'security-logs', filters] as const,
};

export function useAdminMetrics() {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.metrics,
    queryFn: () => adminApi.getMetrics(),
    retry: false,
  });
}

export function useAdminTenants(filters: AdminTenantsFilters, enabled = true) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.tenants(filters),
    queryFn: () => adminApi.listTenants(filters),
    enabled,
    retry: false,
  });
}

export function useUpdateAdminTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAdminTenantPayload;
    }) => adminApi.updateTenant(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'tenants'] }),
        queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.metrics }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'security-logs'] }),
      ]);
    },
  });
}

export function useSecurityAuditLogs(
  filters: SecurityAuditLogsFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.securityLogs(filters),
    queryFn: () => adminApi.listSecurityLogs(filters),
    enabled,
    retry: false,
  });
}
