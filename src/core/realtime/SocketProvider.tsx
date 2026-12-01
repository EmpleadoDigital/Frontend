import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import { useAuthStore } from '@/core/auth/auth.store';
import { useNotificationsStore } from '@/core/realtime/notifications.store';

function resolveWsBaseUrl(): string {
  const envUrl = import.meta.env.VITE_WS_URL?.trim();
  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    (!envUrl || envUrl.startsWith('http://localhost'))
  ) {
    return window.location.origin;
  }
  return envUrl || 'http://localhost:3000';
}

const WS_BASE_URL = resolveWsBaseUrl();

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();
  const addNotification = useNotificationsStore((s) => s.addNotification);
  const setSocketConnected = useNotificationsStore((s) => s.setSocketConnected);

  useEffect(() => {
    if (!accessToken) {
      setSocketConnected(false);
      return;
    }

    const socket: Socket = io(WS_BASE_URL, {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
    });

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('connect_error', () => setSocketConnected(false));

    const invalidate = (keys: string[][], title?: string, description?: string, to = '/copilot', eventName = 'system') => {
      for (const key of keys) {
        void queryClient.invalidateQueries({ queryKey: key });
      }
      if (title && description) {
        addNotification({ title, description, to, event: eventName });
      }
    };

    socket.on('appointment:created', () => {
      invalidate([['appointments']], 'Nueva cita agendada', 'Se registro una cita en tu agenda.', '/appointments', 'appointment:created');
    });

    socket.on('appointment:updated', () => {
      invalidate([['appointments']], 'Cita actualizada', 'El estado de una cita cambio en vivo.', '/appointments', 'appointment:updated');
    });

    socket.on('whatsapp:message', () => {
      invalidate([['conversations']], 'Nuevo mensaje WhatsApp', 'Recibiste un mensaje entrante en tu inbox.', '/inbox', 'whatsapp:message');
    });

    socket.on('whatsapp:status_updated', () => {
      invalidate([['conversations']]);
    });

    socket.on('escalation:created', () => {
      invalidate([['conversations']], 'Escalacion a humano', 'Un cliente requiere tu atencion en WhatsApp.', '/inbox?escalated=true', 'escalation:created');
    });

    socket.on('payment:captured', () => {
      invalidate([['payments']], 'Pago capturado', 'Se confirmo un pago en tiempo real.', '/payments', 'payment:captured');
    });

    socket.on('promotion:sent', () => {
      invalidate([['promotions']], 'Promocion enviada', 'Tu campana promocional fue procesada.', '/promotions', 'promotion:sent');
    });

    socket.on('inventory:low_stock', () => {
      invalidate([['products']], 'Stock bajo', 'Un producto alcanzo su minimo de inventario.', '/products', 'inventory:low_stock');
    });

    socket.on('subscription:updated', () => {
      invalidate([['plans-usage'], ['plans'], ['subscription']], 'Plan actualizado', 'Tu suscripcion y cuotas fueron actualizadas.', '/settings/billing', 'subscription:updated');
    });

    socket.on('security:alert', () => {
      invalidate([['security']], 'Alerta de seguridad', 'Se registro un evento relevante en tu cuenta.', '/settings/security', 'security:alert');
    });

    socket.on('copilot:plan_ready', () => {
      invalidate([['copilot', 'sessions']]);
    });

    socket.on('copilot:execution_progress', () => {
      invalidate([['copilot', 'sessions'], ['plans-usage']]);
    });

    return () => {
      setSocketConnected(false);
      socket.disconnect();
    };
  }, [accessToken, queryClient, addNotification, setSocketConnected]);

  return <>{children}</>;
}
