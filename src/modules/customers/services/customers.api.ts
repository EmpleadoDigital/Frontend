import { apiClient } from '@/core/http/api-client';

export interface CustomerItem {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  tags: string[];
  notes: string | null;
  totalVisits: number;
  lastVisitAt: string | null;
}

export interface CustomersListResponse {
  items: CustomerItem[];
  total: number;
}

export const customersApi = {
  async list(search?: string): Promise<CustomerItem[]> {
    const { data } = await apiClient.get<CustomersListResponse | CustomerItem[]>(
      '/customers',
      { params: search ? { search } : undefined },
    );
    return Array.isArray(data) ? data : (data.items ?? []);
  },

  async create(payload: {
    fullName: string;
    phone: string;
    email?: string;
    tags?: string[];
    notes?: string;
  }): Promise<CustomerItem> {
    const { data } = await apiClient.post<CustomerItem>('/customers', payload);
    return data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/customers/${id}`);
  },
};
