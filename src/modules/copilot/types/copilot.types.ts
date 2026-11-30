export interface CopilotConfirmationItem {
  appointmentId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  serviceName: string;
  startAt: string;
  messageText: string;
  includeLocationPin: boolean;
  selected: boolean;
}

export interface CopilotPaymentItem {
  appointmentId?: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  currency: string;
  messageText: string;
  includePaypalLink: boolean;
  selected: boolean;
}

export interface CopilotPromotionRecipient {
  customerId: string;
  customerName: string;
  customerPhone: string;
  selected: boolean;
}

export interface CopilotPromotionItem {
  title: string;
  targetSegment: 'ALL' | 'FREQUENT' | 'INACTIVE_30D' | 'VIP';
  discountRuleId?: string | null;
  slotStart?: string | null;
  slotEnd?: string | null;
  messageTemplate: string;
  recipients: CopilotPromotionRecipient[];
  selected: boolean;
}

export interface CopilotBlockedAction {
  block: 'payments' | 'promotions';
  reason: string;
  requiredPlan: 'PRO';
}

export interface CopilotPlanPayload {
  summary: string;
  confirmations: CopilotConfirmationItem[];
  payments: CopilotPaymentItem[];
  promotions: CopilotPromotionItem[];
  blockedByPlan: CopilotBlockedAction[];
}

export type CopilotPlanStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'PARTIALLY_APPROVED'
  | 'REJECTED'
  | 'EXECUTED'
  | 'FAILED';

export interface CopilotActionPlan {
  id: string;
  sessionId: string;
  promptText: string;
  status: CopilotPlanStatus;
  planPayloadJson: CopilotPlanPayload;
  executedAt?: string | null;
  createdAt: string;
}

export interface CopilotExecutionSummary {
  confirmations: { sent: number; failed: number; total: number };
  payments: { sent: number; failed: number; total: number };
  promotions: { recipientsSent: number; campaignsCreated: number };
  summary: {
    status: CopilotPlanStatus;
    totalSelected: number;
    totalAvailable: number;
    executedAt: string;
  };
}

export interface CopilotSessionSummary {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  _count?: { plans: number };
}

export interface SessionMessageEntry {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  planId?: string;
  createdAt: string;
}

export interface CopilotSessionDetail {
  id: string;
  title: string;
  messagesJson: SessionMessageEntry[];
  plans: CopilotActionPlan[];
}
