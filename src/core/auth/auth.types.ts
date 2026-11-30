export type UserRole = 'SUPER_ADMIN' | 'OWNER' | 'STAFF';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  tenantId: string | null;
  twoFactorEnabled: boolean;
  mustEnroll2fa?: boolean;
  onboardingCompleted?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  status?: 'authenticated' | '2fa_pending';
  requiresTwoFactor?: boolean;
  tempToken?: string;
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
}
