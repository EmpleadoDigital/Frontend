import { create } from 'zustand';

export interface LiveNotification {
  id: string;
  title: string;
  description: string;
  to: string;
  event: string;
  createdAt: string;
  read: boolean;
}

interface NotificationsState {
  items: LiveNotification[];
  socketConnected: boolean;
  setSocketConnected: (connected: boolean) => void;
  addNotification: (item: Omit<LiveNotification, 'id' | 'read' | 'createdAt'>) => void;
  markAllRead: () => void;
  clearAll: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  items: [],
  socketConnected: false,
  setSocketConnected: (connected) => set({ socketConnected: connected }),
  addNotification: (item) =>
    set((state) => ({
      items: [
        {
          ...item,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...state.items,
      ].slice(0, 25),
    })),
  markAllRead: () =>
    set((state) => ({
      items: state.items.map((n) => ({ ...n, read: true })),
    })),
  clearAll: () => set({ items: [] }),
}));
