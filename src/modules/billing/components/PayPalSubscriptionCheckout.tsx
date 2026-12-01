import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import type { PlanDefinition } from '@/modules/billing/services/plans.api';
import { subscriptionsApi } from '@/modules/billing/services/subscriptions.api';
import { PayPalCardCheckout } from '@/modules/payments/components/PayPalCardCheckout';
import { Badge } from '@/shared/ui/Badge';
import { Modal } from '@/shared/ui/Modal';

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

  const capturePlanMutation = useMutation({
    mutationFn: ({
      paypalOrderId,
      planCode,
    }: {
      paypalOrderId: string;
      planCode: 'BASIC' | 'PRO';
    }) =>
      subscriptionsApi.capturePayPalPlanOrder({
        paypalOrderId,
        planCode,
      }),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ['plans-usage'] });
      void queryClient.invalidateQueries({ queryKey: ['plans'] });
      void queryClient.invalidateQueries({ queryKey: ['subscription'] });
      setError(null);
      onActivated(res.planName);
      onClose();
    },
    onError: (err) => {
      setError(
        extractApiErrorMessage(
          err,
          'No se pudo confirmar el cobro con tarjeta en PayPal Sandbox.',
        ),
      );
    },
  });

  const totalAmount = plan ? plan.monthlyPriceMxn + plan.setupFeeMxn : 0;

  return (
    <Modal
      open={Boolean(plan)}
      onClose={() => {
        setError(null);
        onClose();
      }}
      title={plan ? `Suscribirte a Plan ${plan.name}` : 'Checkout con Tarjeta'}
      description="Pago directo con tarjeta de debito o credito mediante PayPal Sandbox."
    >
      {plan && plan.code !== 'FREE' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#2B2D31]">Plan {plan.name}</span>
              <Badge variant="brand">Pago con tarjeta · Sandbox</Badge>
            </div>
            <div className="flex justify-between text-[#2B2D31]/75">
              <span>Mensualidad</span>
              <span className="font-semibold text-[#2B2D31]">
                ${plan.monthlyPriceMxn.toFixed(2)} MXN / mes
              </span>
            </div>
            {plan.setupFeeMxn > 0 && (
              <div className="flex justify-between text-[#2B2D31]/75">
                <span>Pago inicial unico</span>
                <span className="font-semibold text-[#2B2D31]">
                  ${plan.setupFeeMxn.toFixed(2)} MXN
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#D9DADC] pt-2 font-bold text-[#2B2D31]">
              <span>Total a cobrar hoy</span>
              <span>${totalAmount.toFixed(2)} MXN</span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {capturePlanMutation.isPending ? (
            <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] py-6 text-center space-y-2">
              <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#2B2D31]/20 border-t-[#FFC93C]" />
              <p className="text-xs font-semibold text-[#2B2D31]">
                Confirmando pago con tarjeta y activando tu plan...
              </p>
            </div>
          ) : (
            <PayPalCardCheckout
              amount={totalAmount}
              currency="MXN"
              createOrder={async () => {
                setError(null);
                const created = await subscriptionsApi.createPayPalPlanOrder({
                  planCode: plan.code as 'BASIC' | 'PRO',
                });
                return created.paypalOrderId;
              }}
              onApproveOrder={async (orderId) => {
                await capturePlanMutation.mutateAsync({
                  paypalOrderId: orderId,
                  planCode: plan.code as 'BASIC' | 'PRO',
                });
              }}
              onError={setError}
              submitLabel={`Pagar $${totalAmount.toFixed(2)} MXN y activar ${plan.name}`}
            />
          )}

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#2B2D31]/60">
            <ShieldCheck className="h-3.5 w-3.5 text-[#2B2D31]" />
            Tus permisos y cuotas se actualizan al instante via Socket.IO
          </div>
        </div>
      )}
    </Modal>
  );
}
