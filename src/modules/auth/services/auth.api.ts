import { apiClient, API_BASE_URL } from '@/core/http/api-client';
import type { AuthTokens, AuthUser, LoginResponse } from '@/core/auth/auth.types';
import axios from 'axios';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  fullName: string;
  email: string;
  password: string;
  businessName: string;
}

export interface VerifyTwoFactorDto {
  tempToken: string;
  code?: string;
  backupCode?: string;
}

export const authApi = {
  async login(dto: LoginDto): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', dto);
    return data;
  },

  async register(dto: RegisterDto): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/auth/register', dto);
    return data;
  },

  async verifyTwoFactor(dto: VerifyTwoFactorDto): Promise<{
    accessToken: string;
    refreshToken: string;
    user: AuthUser;
  }> {
    const { data } = await apiClient.post('/auth/2fa/verify', dto);
    return data;
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const { data } = await axios.post<AuthTokens>(
      `${API_BASE_URL}/auth/refresh`,
      { refreshToken },
    );
    return data;
  },

  async getMe(): Promise<AuthUser> {
    const { data } = await apiClient.get<AuthUser>('/auth/me');
    return data;
  },

  async logout(refreshToken?: string | null): Promise<void> {
    await apiClient.post('/auth/logout', { refreshToken });
  },
};
