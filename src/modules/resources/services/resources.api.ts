import { apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';

export interface ResourceItem {
  id: string;
  name: string;
  typeLabel?: string | null;
  color?: string | null;
  isActive: boolean;
}

export interface StaffMember {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: string;
  isActive: boolean;
}

export const resourcesApi = {
  async list(): Promise<ResourceItem[]> {
    const { data } = await apiClient.get('/resources');
    return unwrapArray<ResourceItem>(data);
  },

  async create(payload: {
    name: string;
    typeLabel?: string;
    color?: string;
  }): Promise<ResourceItem> {
    const { data } = await apiClient.post<ResourceItem>('/resources', payload);
    return data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/resources/${id}`);
  },

  async listStaff(): Promise<StaffMember[]> {
    const { data } = await apiClient.get('/resources/staff');
    return unwrapArray<StaffMember>(data);
  },

  async createStaff(payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<StaffMember> {
    const { data } = await apiClient.post<StaffMember>(
      '/resources/staff',
      payload,
    );
    return data;
  },
};
