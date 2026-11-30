import { create } from 'zustand';
import type { AuthTokens, AuthUser } from './auth.types';

const REFRESH_STORAGE_KEY = 'ed_refresh_token';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isHydrated: boolean;
  setSession: (user: AuthUser, tokens: AuthTokens) => void;
  setTokens: (tokens: AuthTokens) => void;
  setUser: (user: AuthUser | null) => void;
  setHydrated: (hydrated: boolean) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken:
    typeof window !== 'undefined'
      ? window.localStorage.getItem(REFRESH_STORAGE_KEY)
      : null,
  user: null,
  isHydrated: false,

  setSession: (user, tokens) => {
    if (typeof window !== 'undefined' && tokens.refreshToken) {
      window.localStorage.setItem(REFRESH_STORAGE_KEY, tokens.refreshToken);
    }
    set({
      user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      isHydrated: true,
    });
  },

  setTokens: (tokens) => {
    if (typeof window !== 'undefined' && tokens.refreshToken) {
      window.localStorage.setItem(REFRESH_STORAGE_KEY, tokens.refreshToken);
    }
    set({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  },

  setUser: (user) => set({ user }),

  setHydrated: (isHydrated) => set({ isHydrated }),

  clearSession: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(REFRESH_STORAGE_KEY);
    }
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      isHydrated: true,
    });
  },
}));
