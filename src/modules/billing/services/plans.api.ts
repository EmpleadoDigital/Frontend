import { apiClient } from '@/core/http/api-client';

export type PlanCode = 'FREE' | 'BASIC' | 'PRO';

export interface PlanQuotaItem {
  currentUsage: number;
  limit: number | null;
  isExceeded: boolean;
  percentage: number | null;
}

export interface PlanUsageResponse {
  tenantId: string;
  plan: {
    code: PlanCode;
    name: string;
  };
  currentPeriodStart: string;
  currentPeriodEnd: string;
  quotas: {
    resources: PlanQuotaItem;
    customers: PlanQuotaItem;
    products: PlanQuotaItem;
    appointmentsMonth: PlanQuotaItem;
    aiRequestsMonth: PlanQuotaItem;
    users: PlanQuotaItem;
  };
  features: Record<string, boolean>;
}

export interface PlanDefinition {
  id: string;
  code: PlanCode;
  name: string;
  monthlyPriceMxn: number;
  setupFeeMxn: number;
  maxUsers: number;
  maxResources: number;
  maxAppointmentsMonth: number | null;
  maxCustomers: number | null;
  maxProducts: number | null;
  maxAiRequestsMonth: number;
  features: Record<string, boolean>;
}

export const plansApi = {
  async getPlans(): Promise<PlanDefinition[]> {
    const { data } = await apiClient.get<PlanDefinition[]>('/plans');
    return data;
  },

  async getTenantUsage(): Promise<PlanUsageResponse> {
    const { data } = await apiClient.get<PlanUsageResponse>('/plans/usage');
    return data;
  },
};
