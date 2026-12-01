import { apiClient } from '@/core/http/api-client';
import type { PlanCode } from '@/modules/billing/services/plans.api';

export interface CurrentSubscriptionResponse {
  id: string;
  tenantId: string;
  status: 'ACTIVE' | 'PAST_DUE' | 'CANCELLED';
  paypalSubscriptionId: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  aiRequestsUsed: number;
  plan: {
    id: string;
    code: PlanCode;
    name: string;
    monthlyPriceMxn: number;
    setupFeeMxn: number;
    features: Record<string, boolean>;
  };
}

export interface CreatePayPalSubscriptionResponse {
  paypalSubscriptionId: string;
  paypalPlanId: string;
  approvalUrl: string;
  status: string;
  planCode: PlanCode;
  monthlyPriceMxn: number;
  setupFeeMxn: number;
}

export interface ActivatePayPalSubscriptionResponse {
  id: string;
  tenantId: string;
  planCode: PlanCode;
  planName: string;
  status: 'ACTIVE' | 'PAST_DUE' | 'CANCELLED';
  paypalSubscriptionId: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
}

export const subscriptionsApi = {
  async getCurrent(): Promise<CurrentSubscriptionResponse> {
    const { data } = await apiClient.get<CurrentSubscriptionResponse>(
      '/subscriptions/current',
    );
    return data;
  },

  async createPayPalSubscription(payload: {
    planCode: 'BASIC' | 'PRO';
    returnUrl?: string;
    cancelUrl?: string;
  }): Promise<CreatePayPalSubscriptionResponse> {
    const { data } = await apiClient.post<CreatePayPalSubscriptionResponse>(
      '/subscriptions/paypal/create',
      payload,
    );
    return data;
  },

  async activatePayPalSubscription(payload: {
    paypalSubscriptionId: string;
    planCode?: PlanCode;
  }): Promise<ActivatePayPalSubscriptionResponse> {
    const { data } = await apiClient.post<ActivatePayPalSubscriptionResponse>(
      '/subscriptions/paypal/activate',
      payload,
    );
    return data;
  },

  async cancelSubscription(reason?: string): Promise<{
    id: string;
    planCode: PlanCode;
    downgradedToFree: boolean;
    historyPreserved: boolean;
  }> {
    const { data } = await apiClient.post('/subscriptions/cancel', { reason });
    return data;
  },
};
