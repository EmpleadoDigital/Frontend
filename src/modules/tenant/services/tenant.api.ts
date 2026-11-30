import { apiClient } from '@/core/http/api-client';

export interface TenantProfile {
  id: string;
  name: string;
  businessType: string;
  logoUrl?: string | null;
  customerLabel?: string | null;
  resourceLabel?: string | null;
  addressText?: string | null;
  onboardingCompleted?: boolean;
  integrations?: {
    whatsappConnected?: boolean;
    googleCalendarConnected?: boolean;
  };
}

export const tenantApi = {
  async getProfile(): Promise<TenantProfile> {
    const { data } = await apiClient.get<TenantProfile>('/tenant/profile');
    return data;
  },
};
