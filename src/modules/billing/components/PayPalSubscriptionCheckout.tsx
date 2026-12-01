import { useState } from 'react';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import type { PlanDefinition } from '@/modules/billing/services/plans.api';
import { subscriptionsApi } from '@/modules/billing/services/subscriptions.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID?.trim() || '';

interface PayPalSubscriptionCheckoutProps {
  plan: PlanDefinition | null;
  onClose: () => void;
  onActivated: (planName: string) => void;
}

export function PayPalSubscriptionCheckout({
  plan,
  onClose,
  onActivated,
}: PayPalSubscriptionCheckoutProps) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  const activateMutation = useMutation({
    mutationFn: (paypalSubscriptionId: string) =>
      subscriptionsApi.activatePayPalSubscription({
        paypalSubscriptionId,
        planCode: plan?.code,
      }),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ['plans-usage'] });
      void queryClient.invalidateQueries({ queryKey: ['plans'] });
      void queryClient.invalidateQueries({ queryKey: ['subscription'] });
      onActivated(res.planName);
      onClose();
    },
    onError: (err) => {
      setError(
        extractApiErrorMessage(
          err,
          'No se pudo activar la suscripcion en PayPal Sandbox.',
        ),
      );
    },
  });

  const fallbackCreateMutation = useMutation({
    mutationFn: async () => {
      if (!plan || plan.code === 'FREE') {
        throw new Error('Plan invalido para checkout PayPal');
      }
      return subscriptionsApi.createPayPalSubscription({
        planCode: plan.code,
      });
    },
    onSuccess: (res) => {
      setFallbackUrl(res.approvalUrl);
    },
    onError: (err) => {
      setError(
        extractApiErrorMessage(
          err,
          'No se pudo crear la suscripcion en PayPal Sandbox.',
        ),
      );
    },
  });

  return (
    <Modal
      open={Boolean(plan)}
      onClose={() => {
        setError(null);
        setFallbackUrl(null);
        onClose();
      }}
      title={plan ? `Suscribirte a Plan ${plan.name}` : 'Checkout PayPal'}
      description="Suscripcion recurrente mensual en MXN mediante PayPal Sandbox."
    >
      {plan && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#2B2D31]">Plan {plan.name}</span>
              <Badge variant="brand">PayPal Sandbox</Badge>
            </div>
            <div className="flex justify-between text-[#2B2D31]/75">
              <span>Mensualidad</span>
              <span className="font-bold text-[#2B2D31]">
                ${plan.monthlyPriceMxn.toFixed(2)} MXN / mes
              </span>
            </div>
            {plan.setupFeeMxn > 0 && (
              <div className="flex justify-between text-[#2B2D31]/75">
                <span>Pago inicial unico</span>
                <span className="font-bold text-[#2B2D31]">
                  ${plan.setupFeeMxn.toFixed(2)} MXN
                </span>
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {activateMutation.isPending ? (
            <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] py-5 text-center space-y-2">
              <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#2B2D31]/20 border-t-[#FFC93C]" />
              <p className="text-xs font-semibold text-[#2B2D31]">
                Activando tu nuevo plan y desbloqueando modulos...
              </p>
            </div>
          ) : PAYPAL_CLIENT_ID && plan.code !== 'FREE' ? (
            <PayPalScriptProvider
              options={{
                clientId: PAYPAL_CLIENT_ID,
                vault: true,
                intent: 'subscription',
                currency: 'MXN',
              }}
            >
              <PayPalButtons
                style={{ layout: 'vertical', label: 'subscribe' }}
                createSubscription={async () => {
                  setError(null);
                  const created =
                    await subscriptionsApi.createPayPalSubscription({
                      planCode: plan.code as 'BASIC' | 'PRO',
                    });
                  return created.paypalSubscriptionId;
                }}
                onApprove={async (data) => {
                  const subId = data.subscriptionID;
                  if (!subId) {
                    setError(
                      'PayPal no devolvio subscriptionID al aprobar el pago.',
                    );
                    return;
                  }
                  await activateMutation.mutateAsync(subId);
                }}
                onCancel={() => {
                  setError('Cancelaste la autorizacion de PayPal Sandbox.');
                }}
                onError={() => {
                  setError(
                    'Error iniciando el widget de PayPal Sandbox. Verifica VITE_PAYPAL_CLIENT_ID.',
                  );
                }}
              />
            </PayPalScriptProvider>
          ) : (
            <div className="space-y-3">
              {!fallbackUrl ? (
                <Button
                  className="w-full"
                  disabled={fallbackCreateMutation.isPending}
                  onClick={() => fallbackCreateMutation.mutate()}
                >
                  {fallbackCreateMutation.isPending
                    ? 'Generando orden en PayPal Sandbox...'
                    : `Generar enlace de suscripcion (${plan.name})`}
                </Button>
              ) : (
                <a href={fallbackUrl} rel="noreferrer" className="block">
                  <Button className="w-full">
                    <ExternalLink className="h-4 w-4" />
                    Continuar en PayPal Sandbox
                  </Button>
                </a>
              )}
              <p className="text-[11px] text-[#2B2D31]/60 text-center">
                Tip: define VITE_PAYPAL_CLIENT_ID en Frontend .env para usar el boton embebido de PayPal JS.
              </p>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#2B2D31]/60">
            <ShieldCheck className="h-3.5 w-3.5 text-[#2B2D31]" />
            Tus permisos se actualizan al instante via Socket.IO
          </div>
        </div>
      )}
    </Modal>
  );
}
