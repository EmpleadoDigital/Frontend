import { apiClient } from '@/core/http/api-client';

export interface OperationalReport {
  period: { from: string; to: string };
  planCode: string;
  confirmations: {
    totalAppointments: number;
    confirmedCount: number;
    confirmationSentCount: number;
    cancelledCount: number;
    noShowCount: number;
    confirmationRate: number;
  };
  payments: {
    restrictedByPlan: boolean;
    paidRecordsCount: number;
    collectedAmountMxn: number;
    pendingBalanceMxn: number;
  };
  promotions: {
    restrictedByPlan: boolean;
    campaignsCount: number;
    totalRecipients: number;
    bookingsConverted: number;
    recoveredSlots: number;
  };
  summary: {
    salesCount: number;
    salesTotalMxn: number;
    recoveredSlots: number;
    collectedAmountMxn: number;
  };
}

export interface KpisReport {
  days: number;
  isProAnalyticsEnabled: boolean;
  confirmationRate: number;
  totalAppointments: number;
  noShowCount: number;
  recoveredSlots: number;
  collectedAmountMxn: number;
  pendingBalanceMxn: number;
  salesTotalMxn: number;
  aiExecutionsCount: number;
}

export const reportsApi = {
  async getOperational(from?: string, to?: string): Promise<OperationalReport> {
    const { data } = await apiClient.get<OperationalReport>(
      '/reports/operational',
      { params: { from, to } },
    );
    return data;
  },

  async getKpis(days = 30): Promise<KpisReport> {
    const { data } = await apiClient.get<KpisReport>('/reports/kpis', {
      params: { days },
    });
    return data;
  },
};
