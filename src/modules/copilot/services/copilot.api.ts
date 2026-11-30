import { apiClient } from '@/core/http/api-client';
import type {
  CopilotActionPlan,
  CopilotExecutionSummary,
  CopilotPlanPayload,
  CopilotSessionDetail,
  CopilotSessionSummary,
} from '@/modules/copilot/types/copilot.types';

export interface CopilotChatResponse {
  sessionId: string;
  plan: CopilotActionPlan;
  payload: CopilotPlanPayload;
}

export interface ExecuteCopilotPlanRequest {
  confirmations?: Array<{
    appointmentId: string;
    messageText?: string;
    includeLocationPin?: boolean;
    selected: boolean;
  }>;
  payments?: Array<{
    appointmentId?: string;
    customerId: string;
    messageText?: string;
    includePaypalLink?: boolean;
    selected: boolean;
  }>;
  promotions?: Array<{
    title: string;
    messageTemplate: string;
    selected: boolean;
    recipients: Array<{ customerId: string; selected: boolean }>;
  }>;
}

export const copilotApi = {
  async listSessions(): Promise<CopilotSessionSummary[]> {
    const { data } = await apiClient.get<CopilotSessionSummary[]>(
      '/copilot/sessions',
    );
    return data;
  },

  async getSession(sessionId: string): Promise<CopilotSessionDetail> {
    const { data } = await apiClient.get<CopilotSessionDetail>(
      `/copilot/sessions/${sessionId}`,
    );
    return data;
  },

  async chat(payload: {
    prompt: string;
    sessionId?: string;
  }): Promise<CopilotChatResponse> {
    const { data } = await apiClient.post<CopilotChatResponse>(
      '/copilot/chat',
      payload,
    );
    return data;
  },

  async executePlan(
    planId: string,
    payload: ExecuteCopilotPlanRequest,
  ): Promise<{ plan: CopilotActionPlan; results: CopilotExecutionSummary }> {
    const { data } = await apiClient.post(
      `/copilot/plans/${planId}/execute`,
      payload,
    );
    return data;
  },

  async rejectPlan(planId: string): Promise<CopilotActionPlan> {
    const { data } = await apiClient.post<CopilotActionPlan>(
      `/copilot/plans/${planId}/reject`,
    );
    return data;
  },
};
