import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';
import { useAuthStore } from '@/core/auth/auth.store';
import {
  usePlanLimitModalStore,
  type PlanLimitDetail,
} from '@/core/billing/plan-limit.store';

function resolveApiBaseUrl(): string {
  const envUrl = import.meta.env.VITE_API_URL?.trim();
  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    (!envUrl || envUrl.startsWith('http://localhost'))
  ) {
    return '/api';
  }
  return envUrl || 'http://localhost:3000/api';
}

export const API_BASE_URL = resolveApiBaseUrl();

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null) {
  for (const item of failedQueue) {
    if (error) {
      item.reject(error);
    } else if (token) {
      item.resolve(token);
    }
  }
  failedQueue = [];
}

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ code?: string; message?: string; details?: PlanLimitDetail }>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 403 &&
      error.response.data?.code === 'PLAN_LIMIT_REACHED'
    ) {
      const data = error.response.data as unknown as PlanLimitDetail & {
        details?: PlanLimitDetail;
      };
      const detail: PlanLimitDetail = data.details ?? {
        feature: data.feature ?? 'feature',
        currentPlan: data.currentPlan ?? 'FREE',
        requiredPlan: data.requiredPlan ?? 'BASIC',
        currentUsage: data.currentUsage ?? 0,
        limit: data.limit ?? 0,
        message:
          data.message ??
          'Has alcanzado el limite de tu plan actual. Actualiza para continuar.',
      };
      usePlanLimitModalStore.getState().openModal(detail);
      return Promise.reject(error);
    }

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      const refreshToken = useAuthStore.getState().refreshToken;
      if (!refreshToken) {
        useAuthStore.getState().clearSession();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post<{
          accessToken: string;
          refreshToken: string;
        }>(`${API_BASE_URL}/auth/refresh`, { refreshToken });

        useAuthStore.getState().setTokens({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
        });

        processQueue(null, res.data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${res.data.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().clearSession();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);
