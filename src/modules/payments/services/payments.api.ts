import { apiClient } from '@/core/http/api-client';

export interface PendingPaymentItem {
  appointmentId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  serviceName: string;
  resourceName: string;
  startAt: string;
  priceTotal: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus: 'UNPAID' | 'PARTIAL' | 'PAID';
}

export interface PaymentRecordItem {
  id: string;
  amount: number;
  currency: string;
  provider: 'MANUAL' | 'PAYPAL_SANDBOX';
  status: 'PENDING' | 'PAID' | 'FAILED';
  paidAt: string | null;
  createdAt: string;
  customer?: { id: string; fullName: string; phone: string } | null;
  appointment?: {
    id: string;
    startAt: string;
    service?: { name: string };
  } | null;
}

export const paymentsApi = {
  async listPending(): Promise<PendingPaymentItem[]> {
    const { data } = await apiClient.get<PendingPaymentItem[]>('/payments/pending');
    return data;
  },

  async listRecords(): Promise<PaymentRecordItem[]> {
    const { data } = await apiClient.get<PaymentRecordItem[]>('/payments');
    return data;
  },

  async registerManual(payload: {
    appointmentId: string;
    amount: number;
  }): Promise<unknown> {
    const { data } = await apiClient.post('/payments/manual', payload);
    return data;
  },
};
