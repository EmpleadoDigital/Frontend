import { apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';

export interface TwoFactorSetupResponse {
  secret: string;
  otpauthUrl: string;
  qrCodeDataUrl?: string;
}

export interface TwoFactorEnableResponse {
  enabled: boolean;
  backupCodes: string[];
}

export interface ActiveSessionItem {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface SecurityAuditLogItem {
  id: string;
  eventType: string;
  ipAddress: string | null;
  userAgent: string | null;
  metadataJson?: Record<string, unknown> | null;
  createdAt: string;
}

export const securityApi = {
  async setup2fa(): Promise<TwoFactorSetupResponse> {
    const { data } = await apiClient.post<TwoFactorSetupResponse>('/auth/2fa/setup');
    return data;
  },

  async enable2fa(code: string): Promise<TwoFactorEnableResponse> {
    const { data } = await apiClient.post<TwoFactorEnableResponse>('/auth/2fa/enable', {
      code,
    });
    return data;
  },

  async regenerateBackupCodes(code: string): Promise<{ backupCodes: string[] }> {
    const { data } = await apiClient.post<{ backupCodes: string[] }>(
      '/auth/2fa/backup-codes',
      { code },
    );
    return data;
  },

  async getSessions(): Promise<ActiveSessionItem[]> {
    const { data } = await apiClient.get('/security/sessions');
    return unwrapArray<ActiveSessionItem>(data);
  },

  async revokeSession(sessionId: string): Promise<void> {
    await apiClient.delete(`/security/sessions/${sessionId}`);
  },

  async revokeAllSessions(): Promise<void> {
    await apiClient.delete('/security/sessions');
  },

  async getAuditLogs(): Promise<SecurityAuditLogItem[]> {
    const { data } = await apiClient.get('/security/audit-logs');
    return unwrapArray<SecurityAuditLogItem>(data);
  },
};
