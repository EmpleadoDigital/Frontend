import { apiClient } from '@/core/http/api-client';

export interface ConversationMessage {
  id: string;
  direction: 'INBOUND' | 'OUTBOUND';
  messageType: 'TEXT' | 'TEMPLATE' | 'INTERACTIVE' | 'LOCATION';
  body: string;
  deliveryStatus: 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
  createdAt: string;
}

export interface ConversationItem {
  id: string;
  customerId: string;
  customer: {
    id: string;
    fullName: string;
    phone: string;
    tags: string[];
  };
  lastMessageAt: string | null;
  lastInboundAt: string | null;
  isWindow24hOpen: boolean;
  automationPaused: boolean;
  escalationReason: string | null;
  unreadCount: number;
  lastMessage: ConversationMessage | null;
}

export const conversationsApi = {
  async list(escalatedOnly = false): Promise<ConversationItem[]> {
    const { data } = await apiClient.get<ConversationItem[]>('/conversations', {
      params: escalatedOnly ? { escalatedOnly: true } : undefined,
    });
    return data;
  },

  async getMessages(conversationId: string): Promise<{
    conversation: ConversationItem;
    messages: ConversationMessage[];
  }> {
    const { data } = await apiClient.get(`/conversations/${conversationId}/messages`);
    return data;
  },

  async reply(
    conversationId: string,
    payload: { text?: string; templateName?: string; bodyParameters?: string[] },
  ): Promise<unknown> {
    const { data } = await apiClient.post(
      `/conversations/${conversationId}/reply`,
      payload,
    );
    return data;
  },

  async resumeAi(conversationId: string): Promise<ConversationItem> {
    const { data } = await apiClient.patch<ConversationItem>(
      `/conversations/${conversationId}/resume-ai`,
    );
    return data;
  },
};
