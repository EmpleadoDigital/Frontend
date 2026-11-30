import { apiClient } from '@/core/http/api-client';

export type AppointmentStatus =
  | 'SCHEDULED'
  | 'CONFIRMATION_SENT'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'NO_SHOW';

export interface AppointmentItem {
  id: string;
  customerId: string;
  resourceId: string;
  serviceId: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  paymentStatus: 'UNPAID' | 'PARTIAL' | 'PAID';
  priceTotal: number;
  amountPaid: number;
  notes?: string | null;
  customer?: { id: string; fullName: string; phone: string };
  resource?: { id: string; name: string; color?: string };
  service?: { id: string; name: string; durationMin?: number };
}

export interface ResourceOption {
  id: string;
  name: string;
  color?: string;
}

export interface ServiceOption {
  id: string;
  name: string;
  durationMin?: number;
  price: number;
}

export const appointmentsApi = {
  async list(params?: {
    from?: string;
    to?: string;
    resourceId?: string;
  }): Promise<AppointmentItem[]> {
    const { data } = await apiClient.get<
      AppointmentItem[] | { items: AppointmentItem[] }
    >('/appointments', { params });
    return Array.isArray(data) ? data : (data.items ?? []);
  },

  async create(payload: {
    customerId: string;
    resourceId: string;
    serviceId: string;
    startAt: string;
    notes?: string;
  }): Promise<AppointmentItem> {
    const { data } = await apiClient.post<AppointmentItem>(
      '/appointments',
      payload,
    );
    return data;
  },

  async updateStatus(
    id: string,
    status: AppointmentStatus,
  ): Promise<AppointmentItem> {
    const { data } = await apiClient.patch<AppointmentItem>(
      `/appointments/${id}/status`,
      { status },
    );
    return data;
  },

  async listResources(): Promise<ResourceOption[]> {
    const { data } = await apiClient.get<
      ResourceOption[] | { items: ResourceOption[] }
    >('/resources');
    return Array.isArray(data) ? data : (data.items ?? []);
  },

  async listServices(): Promise<ServiceOption[]> {
    const { data } = await apiClient.get<
      ServiceOption[] | { items: ServiceOption[] }
    >('/services');
    return Array.isArray(data) ? data : (data.items ?? []);
  },
};
