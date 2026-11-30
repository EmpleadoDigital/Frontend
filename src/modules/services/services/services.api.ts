import { apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';

export interface ServiceItem {
  id: string;
  name: string;
  description?: string | null;
  durationMin: number;
  price: number;
  depositAmount?: number | null;
  color?: string | null;
  isActive: boolean;
}

export const servicesApi = {
  async list(): Promise<ServiceItem[]> {
    const { data } = await apiClient.get('/services');
    return unwrapArray<ServiceItem>(data);
  },

  async create(payload: {
    name: string;
    description?: string;
    durationMin: number;
    price: number;
    depositAmount?: number;
  }): Promise<ServiceItem> {
    const { data } = await apiClient.post<ServiceItem>('/services', payload);
    return data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/services/${id}`);
  },
};
