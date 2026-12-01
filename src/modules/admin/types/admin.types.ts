export type AdminPlanCode = 'FREE' | 'BASIC' | 'PRO';

export type AdminSubscriptionStatus = 'ACTIVE' | 'PAST_DUE' | 'CANCELLED';

export type SecurityEventType =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOCKOUT'
  | 'TWO_FACTOR_ENABLED'
  | 'TWO_FACTOR_DISABLED'
  | 'TWO_FACTOR_FAILED'
  | 'TOKEN_ROTATED'
  | 'TOKEN_REUSE_DETECTED'
  | 'SECRET_UPDATED';

export interface AdminMetrics {
  tenants: {
    total: number;
    active: number;
    inactive: number;
  };
  subscriptions: {
    active: number;
    cancelled: number;
    mrrMxn: number;
    churnRatePercent: number;
  };
  byPlan: Array<{
    planCode: AdminPlanCode;
    count: number;
  }>;
  byBusinessType: Array<{
    businessType: string;
    count: number;
  }>;
  aiUsage: {
    executionsCount: number;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
  whatsappUsage: {
    totalMessages: number;
    outboundMessages: number;
    inboundMessages: number;
    failedMessages: number;
  };
}

export interface AdminTenantItem {
  id: string;
  name: string;
  slug: string;
  businessType: string;
  isActive: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
  planCode: AdminPlanCode | null;
  planName: string | null;
  subscriptionStatus: AdminSubscriptionStatus | null;
  aiRequestsUsed: number;
  counts: {
    users: number;
    customers: number;
    appointments: number;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminTenantsResponse {
  data: AdminTenantItem[];
  meta: PaginationMeta;
}

export interface AdminTenantsFilters {
  page?: number;
  limit?: number;
  search?: string;
  planCode?: AdminPlanCode | '';
  businessType?: string;
  isActive?: 'true' | 'false' | '';
}

export interface UpdateAdminTenantPayload {
  planCode?: AdminPlanCode;
  isActive?: boolean;
  subscriptionStatus?: AdminSubscriptionStatus;
  reason?: string;
}

export interface UpdateAdminTenantResponse {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  planCode: AdminPlanCode | null;
  subscriptionStatus: AdminSubscriptionStatus | null;
  planChanged: boolean;
}

export interface SecurityAuditLogItem {
  id: string;
  tenantId: string | null;
  userId: string | null;
  eventType: SecurityEventType;
  ipAddress: string | null;
  metadataJson: unknown;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    role: string;
  } | null;
  tenant?: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export interface SecurityAuditLogsResponse {
  data: SecurityAuditLogItem[];
  meta: PaginationMeta;
}

export interface SecurityAuditLogsFilters {
  page?: number;
  limit?: number;
  eventType?: SecurityEventType | '';
  tenantId?: string;
  userId?: string;
  from?: string;
  to?: string;
}
