import { apiClient } from '@/core/http/api-client';

export interface BusinessTemplate {
  businessType: string;
  label: string;
  customerLabel: string;
  resourceLabel: string;
  defaultServices: Array<{
    name: string;
    durationMin: number;
    price: number;
  }>;
}

export const onboardingApi = {
  async getTemplates(): Promise<BusinessTemplate[]> {
    const { data } = await apiClient.get<BusinessTemplate[]>(
      '/onboarding/templates',
    );
    return data;
  },

  async complete(payload: {
    businessType: string;
    customerLabel?: string;
    resourceLabel?: string;
    resources?: Array<{ name: string; color?: string }>;
    services?: Array<{ name: string; durationMin: number; price: number }>;
  }) {
    const { data } = await apiClient.post('/onboarding/complete', payload);
    return data;
  },
};
