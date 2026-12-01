import { apiClient } from '@/core/http/api-client';
import type {
  AdminMetrics,
  AdminTenantsFilters,
  AdminTenantsResponse,
  SecurityAuditLogsFilters,
  SecurityAuditLogsResponse,
  UpdateAdminTenantPayload,
  UpdateAdminTenantResponse,
} from '@/modules/admin/types/admin.types';

function cleanParams<T extends object>(params: T): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      result[key] = value as string | number;
    }
  }
  return result;
}

export const adminApi = {
  async getMetrics(): Promise<AdminMetrics> {
    const { data } = await apiClient.get<AdminMetrics>('/admin/metrics');
    return data;
  },

  async listTenants(filters: AdminTenantsFilters = {}): Promise<AdminTenantsResponse> {
    const { data } = await apiClient.get<AdminTenantsResponse>('/admin/tenants', {
      params: cleanParams(filters),
    });
    return data;
  },

  async updateTenant(
    id: string,
    payload: UpdateAdminTenantPayload,
  ): Promise<UpdateAdminTenantResponse> {
    const { data } = await apiClient.patch<UpdateAdminTenantResponse>(
      `/admin/tenants/${id}`,
      payload,
    );
    return data;
  },

  async listSecurityLogs(
    filters: SecurityAuditLogsFilters = {},
  ): Promise<SecurityAuditLogsResponse> {
    const { data } = await apiClient.get<SecurityAuditLogsResponse>(
      '/admin/security-logs',
      {
        params: cleanParams(filters),
      },
    );
    return data;
  },
};
