import { useEffect } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { authApi } from '@/modules/auth/services/auth.api';

export function useHydrateAuth() {
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const setSession = useAuthStore((s) => s.setSession);
  const setTokens = useAuthStore((s) => s.setTokens);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setHydrated = useAuthStore((s) => s.setHydrated);

  useEffect(() => {
    if (isHydrated) return;

    let cancelled = false;
    async function hydrate() {
      if (!refreshToken && !accessToken) {
        if (!cancelled) setHydrated(true);
        return;
      }

      try {
        let currentTokens = {
          accessToken: accessToken ?? '',
          refreshToken: refreshToken ?? '',
        };
        if (!currentTokens.accessToken && currentTokens.refreshToken) {
          currentTokens = await authApi.refresh(currentTokens.refreshToken);
          if (!cancelled) setTokens(currentTokens);
        }
        const user = await authApi.getMe();
        if (!cancelled) {
          setSession(user, currentTokens);
        }
      } catch {
        if (!cancelled) {
          clearSession();
        }
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [accessToken, refreshToken, isHydrated, setSession, setTokens, clearSession, setHydrated]);
}

export function extractApiErrorMessage(err: unknown, fallback: string): string {
  if (
    err &&
    typeof err === 'object' &&
    'response' in err &&
    err.response &&
    typeof err.response === 'object' &&
    'data' in err.response &&
    err.response.data &&
    typeof err.response.data === 'object'
  ) {
    const data = err.response.data as { message?: string | string[] };
    if (Array.isArray(data.message)) {
      return data.message.join('. ');
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
  }
  return fallback;
}
