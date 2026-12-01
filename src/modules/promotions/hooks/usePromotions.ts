import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { promotionsApi } from '@/modules/promotions/services/promotions.api';
import type {
  CreatePromotionPayload,
  PromotionSegment,
  SendPromotionPayload,
} from '@/modules/promotions/types/promotions.types';

export function usePromotionsList() {
  return useQuery({
    queryKey: ['promotions'],
    queryFn: promotionsApi.list,
  });
}

export function useAudiencePreview(params: {
  segment: PromotionSegment;
  tag?: string;
  inactiveDays?: number;
  minAppointments?: number;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: [
      'promotions',
      'audience',
      params.segment,
      params.tag ?? '',
      params.inactiveDays ?? 30,
      params.minAppointments ?? 2,
    ],
    queryFn: () =>
      promotionsApi.previewAudience({
        segment: params.segment,
        tag: params.tag?.trim() || undefined,
        inactiveDays: params.inactiveDays,
        minAppointments: params.minAppointments,
      }),
    enabled: params.enabled ?? true,
  });
}

export function useActiveDiscountRules() {
  return useQuery({
    queryKey: ['discount-rules', 'active'],
    queryFn: promotionsApi.listActiveDiscountRules,
  });
}

export function usePromotionCustomers() {
  return useQuery({
    queryKey: ['promotions', 'customers'],
    queryFn: promotionsApi.listCustomers,
  });
}

export function useCreatePromotion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePromotionPayload) =>
      promotionsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['promotions'] });
    },
  });
}

export function useSendPromotion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      campaignId,
      payload,
    }: {
      campaignId: string;
      payload: SendPromotionPayload;
    }) => promotionsApi.send(campaignId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['promotions'] });
    },
  });
}
