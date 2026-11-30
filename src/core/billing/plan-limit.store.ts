import { create } from 'zustand';

export interface PlanLimitDetail {
  feature: string;
  currentPlan: string;
  requiredPlan: string;
  currentUsage: number;
  limit: number;
  message: string;
}

interface PlanLimitModalState {
  detail: PlanLimitDetail | null;
  openModal: (detail: PlanLimitDetail) => void;
  closeModal: () => void;
}

export const usePlanLimitModalStore = create<PlanLimitModalState>((set) => ({
  detail: null,
  openModal: (detail) => set({ detail }),
  closeModal: () => set({ detail: null }),
}));
