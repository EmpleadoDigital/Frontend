import { apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';
import type {
  ActiveDiscountRuleOption,
  AudienceCustomer,
  AudiencePreviewResponse,
  CreatePromotionPayload,
  PromotionCampaignItem,
  PromotionSegment,
  SendPromotionPayload,
} from '@/modules/promotions/types/promotions.types';

export const promotionsApi = {
  async list(): Promise<PromotionCampaignItem[]> {
    const { data } = await apiClient.get<PromotionCampaignItem[]>('/promotions');
    return unwrapArray<PromotionCampaignItem>(data);
  },

  async previewAudience(params: {
    segment?: PromotionSegment;
    tag?: string;
    inactiveDays?: number;
    minAppointments?: number;
    customerIds?: string;
  }): Promise<AudiencePreviewResponse> {
    const { data } = await apiClient.get<AudiencePreviewResponse>(
      '/promotions/preview-audience',
      { params },
    );
    return data;
  },

  async create(payload: CreatePromotionPayload): Promise<PromotionCampaignItem> {
    const { data } = await apiClient.post<PromotionCampaignItem>(
      '/promotions',
      payload,
    );
    return data;
  },

  async send(
    campaignId: string,
    payload: SendPromotionPayload,
  ): Promise<{
    campaign: PromotionCampaignItem;
    sent: number;
    failed: number;
    totalTargeted: number;
  }> {
    const { data } = await apiClient.post(
      `/promotions/${campaignId}/send`,
      payload,
    );
    return data;
  },

  async listActiveDiscountRules(): Promise<ActiveDiscountRuleOption[]> {
    const { data } = await apiClient.get('/discount-rules/active');
    return unwrapArray<ActiveDiscountRuleOption>(data);
  },

  async listCustomers(): Promise<AudienceCustomer[]> {
    const { data } = await apiClient.get('/customers', {
      params: { limit: 100 },
    });
    return unwrapArray<AudienceCustomer>(data);
  },
};
