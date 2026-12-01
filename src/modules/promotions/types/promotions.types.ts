export type PromotionSegment = 'ALL' | 'FREQUENT' | 'INACTIVE' | 'CUSTOM';
export type CampaignSource = 'MANUAL' | 'COPILOT';
export type CampaignStatus = 'DRAFT' | 'SENT';

export interface ActiveDiscountRuleOption {
  id: string;
  name: string;
  code: string | null;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export interface AudienceCustomer {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  tags: string[];
  appointmentsCount: number;
  lastAppointmentAt: string | null;
}

export interface AudiencePreviewResponse {
  segment: PromotionSegment;
  total: number;
  recipients: AudienceCustomer[];
}

export interface PromotionCampaignItem {
  id: string;
  tenantId: string;
  title: string;
  messageTemplate: string;
  discountRuleId: string | null;
  targetSegment: PromotionSegment;
  slotStart: string | null;
  slotEnd: string | null;
  source: CampaignSource;
  status: CampaignStatus;
  recipientsCount: number;
  bookingsConverted: number;
  tenantRecoveredAppointments?: number;
  sentAt: string | null;
  createdAt: string;
  discountRule: ActiveDiscountRuleOption | null;
}

export interface CreatePromotionPayload {
  title: string;
  messageTemplate: string;
  discountRuleId?: string;
  targetSegment?: PromotionSegment;
  slotStart?: string;
  slotEnd?: string;
  source?: CampaignSource;
}

export interface SendPromotionPayload {
  recipientCustomerId?: string;
  customerIds?: string[];
  tag?: string;
  inactiveDays?: number;
  minAppointments?: number;
}
