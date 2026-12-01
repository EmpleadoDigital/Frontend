import axios from 'axios';
import { API_BASE_URL, apiClient } from '@/core/http/api-client';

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
  paypalOrderId?: string | null;
  approvalUrl?: string | null;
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

export interface PublicPaymentSummary {
  paymentId: string;
  amount: number;
  currency: string;
  provider: 'MANUAL' | 'PAYPAL_SANDBOX';
  paypalOrderId: string | null;
  approvalUrl: string | null;
  status: 'PENDING' | 'PAID' | 'FAILED';
  paidAt: string | null;
  createdAt: string;
  business: {
    name: string;
    businessType: string;
    logoUrl: string | null;
  };
  customerName: string | null;
  appointment: {
    id: string;
    startAt: string;
    endAt: string;
    serviceName: string;
    priceTotal: number;
    amountPaid: number;
    paymentStatus: 'UNPAID' | 'PARTIAL' | 'PAID';
  } | null;
}

export interface CreatePayPalOrderResponse {
  paymentId: string;
  paypalOrderId: string;
  approvalUrl: string;
  publicUrl: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PAID' | 'FAILED';
}

export interface CapturePayPalOrderResponse {
  alreadyPaid: boolean;
  paymentId: string;
  paypalOrderId: string;
  paypalCaptureId: string;
  status: 'PENDING' | 'PAID' | 'FAILED';
  paidAt: string | null;
  appointmentPaymentStatus?: 'UNPAID' | 'PARTIAL' | 'PAID' | null;
}

export interface SendReminderResponse {
  paymentId: string;
  appointmentId: string | null;
  customerId: string | null;
  customerPhone: string;
  amount: number;
  currency: string;
  paymentUrl: string;
  approvalUrl: string | null;
  clabeIncluded: boolean;
  metaMessageId: string;
  deliveryStatus: string;
}

export interface PayPalClientConfig {
  configured: boolean;
  clientId: string | null;
  mode: string;
  currency: string;
}

const publicHttp = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const paymentsApi = {
  async getPayPalClientConfig(): Promise<PayPalClientConfig> {
    const { data } = await publicHttp.get<PayPalClientConfig>(
      '/payments/paypal/config',
    );
    return data;
  },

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

  async createPayPalOrder(payload: {
    appointmentId: string;
    amount?: number;
    currency?: string;
  }): Promise<CreatePayPalOrderResponse> {
    const { data } = await apiClient.post<CreatePayPalOrderResponse>(
      '/payments/paypal/create-order',
      payload,
    );
    return data;
  },

  async sendReminder(
    paymentOrAppointmentId: string,
    payload: {
      includePayPalLink?: boolean;
      includeBankClabe?: boolean;
      customMessage?: string;
    } = {},
  ): Promise<SendReminderResponse> {
    const { data } = await apiClient.post<SendReminderResponse>(
      `/payments/${paymentOrAppointmentId}/send-reminder`,
      payload,
    );
    return data;
  },

  async getPublicSummary(paymentId: string): Promise<PublicPaymentSummary> {
    const { data } = await publicHttp.get<PublicPaymentSummary>(
      `/payments/public/${encodeURIComponent(paymentId)}`,
    );
    return data;
  },

  async capturePayPalOrder(
    paypalOrderId: string,
  ): Promise<CapturePayPalOrderResponse> {
    const { data } = await publicHttp.post<CapturePayPalOrderResponse>(
      '/payments/paypal/capture',
      { paypalOrderId },
    );
    return data;
  },
};
