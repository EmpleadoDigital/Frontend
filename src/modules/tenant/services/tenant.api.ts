import { apiClient } from '@/core/http/api-client';

export interface TenantProfile {
  id: string;
  name: string;
  businessType: string;
  logoUrl?: string | null;
  customerLabel?: string | null;
  resourceLabel?: string | null;
  address?: string | null;
  addressText?: string | null;
  googlePlaceId?: string | null;
  lat?: number | null;
  lng?: number | null;
  arrivalNotes?: string | null;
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

  async updateProfile(payload: {
    name?: string;
    customerLabel?: string;
    resourceLabel?: string;
    address?: string;
    googlePlaceId?: string;
    lat?: number;
    lng?: number;
    arrivalNotes?: string;
    bankClabe?: string;
  }): Promise<TenantProfile> {
    const { data } = await apiClient.patch<TenantProfile>(
      '/tenant/profile',
      payload,
    );
    return data;
  },

  async uploadLogo(file: File): Promise<TenantProfile> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<TenantProfile>(
      '/tenant/logo',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return data;
  },
};
