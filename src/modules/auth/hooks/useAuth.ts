import { useEffect } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { authApi } from '@/modules/auth/services/auth.api';

let activeHydrationPromise: Promise<void> | null = null;

export function useHydrateAuth() {
  const isHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    if (isHydrated) return;

    if (!activeHydrationPromise) {
      activeHydrationPromise = (async () => {
        const { accessToken, refreshToken, setSession, setTokens, clearSession, setHydrated } =
          useAuthStore.getState();

        if (!refreshToken && !accessToken) {
          setHydrated(true);
          return;
        }

        try {
          let currentTokens = {
            accessToken: accessToken ?? '',
            refreshToken: refreshToken ?? '',
          };

          if (!currentTokens.accessToken && currentTokens.refreshToken) {
            const refreshed = await authApi.refresh(currentTokens.refreshToken);
            currentTokens = {
              accessToken: refreshed.accessToken,
              refreshToken: refreshed.refreshToken,
            };
            setTokens(currentTokens);
          }

          const user = await authApi.getMe();
          setSession(user, currentTokens);
        } catch {
          clearSession();
        } finally {
          activeHydrationPromise = null;
        }
      })();
    }
  }, [isHydrated]);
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
