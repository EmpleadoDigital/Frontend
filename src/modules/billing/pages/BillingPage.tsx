import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldAlert } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { PayPalSubscriptionCheckout } from '@/modules/billing/components/PayPalSubscriptionCheckout';
import { PlanComparisonCards } from '@/modules/billing/components/PlanComparisonCards';
import { QuotaProgressBar } from '@/modules/billing/components/QuotaProgressBar';
import { usePlanAccess } from '@/modules/billing/hooks/usePlanAccess';
import {
  plansApi,
  type PlanCode,
  type PlanDefinition,
} from '@/modules/billing/services/plans.api';
import { subscriptionsApi } from '@/modules/billing/services/subscriptions.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/Card';
import { Modal } from '@/shared/ui/Modal';

export function BillingPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const { usage, planCode } = usePlanAccess();
  const [checkoutPlan, setCheckoutPlan] = useState<PlanDefinition | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const returnHandled = useRef(false);

  const plansQuery = useQuery({
    queryKey: ['plans'],
    queryFn: plansApi.getPlans,
  });

  const subscriptionQuery = useQuery({
    queryKey: ['subscription', 'current'],
    queryFn: subscriptionsApi.getCurrent,
    retry: false,
  });

  const cancelMutation = useMutation({
    mutationFn: () =>
      subscriptionsApi.cancelSubscription(cancelReason.trim() || undefined),
    onSuccess: () => {
      setCancelModalOpen(false);
      setCancelReason('');
      setBanner({
        type: 'success',
        text: 'Suscripcion cancelada. Cambiaste al Plan Gratis conservando todo tu historial intacto.',
      });
      void queryClient.invalidateQueries({ queryKey: ['plans-usage'] });
      void queryClient.invalidateQueries({ queryKey: ['plans'] });
      void queryClient.invalidateQueries({ queryKey: ['subscription'] });
    },
    onError: (err) => {
      setBanner({
        type: 'error',
        text: extractApiErrorMessage(
          err,
          'No se pudo cancelar la suscripcion actual.',
        ),
      });
    },
  });

  useEffect(() => {
    const subStatus = searchParams.get('subscription');
    const subId = searchParams.get('subscription_id');
    const targetPlan = searchParams.get('plan') as PlanCode | null;

    if (
      subStatus === 'approved' &&
      subId &&
      !returnHandled.current
    ) {
      returnHandled.current = true;
      void subscriptionsApi
        .activatePayPalSubscription({
          paypalSubscriptionId: subId,
          planCode: targetPlan ?? undefined,
        })
        .then((res) => {
          setBanner({
            type: 'success',
            text: `Suscripcion activada en vivo: ahora estas en Plan ${res.planName}.`,
          });
          void queryClient.invalidateQueries({ queryKey: ['plans-usage'] });
          void queryClient.invalidateQueries({ queryKey: ['plans'] });
          void queryClient.invalidateQueries({ queryKey: ['subscription'] });
          setSearchParams({}, { replace: true });
        })
        .catch((err) => {
          setBanner({
            type: 'error',
            text: extractApiErrorMessage(
              err,
              'No se pudo activar la suscripcion tras volver de PayPal.',
            ),
          });
        });
    }
  }, [searchParams, setSearchParams, queryClient]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            Planes, Cuotas y Membresia
          </h1>
          <p className="mt-1 text-sm text-[#2B2D31]/65">
            Compara capacidades, revisa tu consumo y gestiona tu suscripcion en PayPal Sandbox.
          </p>
        </div>
        {subscriptionQuery.data && (
          <div className="flex items-center gap-2 rounded-xl border border-[#D9DADC] bg-white px-3.5 py-2 text-xs">
            <span className="text-[#2B2D31]/65">Suscripcion:</span>
            <Badge variant="brand">{subscriptionQuery.data.plan.name}</Badge>
            <Badge
              variant={
                subscriptionQuery.data.status === 'ACTIVE'
                  ? 'success'
                  : 'warning'
              }
            >
              {subscriptionQuery.data.status}
            </Badge>
          </div>
        )}
      </div>

      {banner && (
        <div
          className={
            banner.type === 'success'
              ? 'rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800'
              : 'rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700'
          }
        >
          {banner.text}
        </div>
      )}

      {usage && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Consumo del periodo actual</CardTitle>
                <CardDescription>
                  Plan activo: {usage.plan.name} ({usage.plan.code}) · Vigencia
                  hasta{' '}
                  {new Date(usage.currentPeriodEnd).toLocaleDateString('es-MX')}
                </CardDescription>
              </div>
              <Badge variant="brand">{usage.plan.name}</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <QuotaProgressBar
              label="Ordenes Copiloto Gemini / mes"
              currentUsage={usage.quotas.aiRequestsMonth.currentUsage}
              limit={usage.quotas.aiRequestsMonth.limit}
            />
            <QuotaProgressBar
              label="Citas del mes"
              currentUsage={usage.quotas.appointmentsMonth.currentUsage}
              limit={usage.quotas.appointmentsMonth.limit}
            />
            <QuotaProgressBar
              label="Clientes"
              currentUsage={usage.quotas.customers.currentUsage}
              limit={usage.quotas.customers.limit}
            />
            <QuotaProgressBar
              label="Recursos / Colaboradores"
              currentUsage={usage.quotas.resources.currentUsage}
              limit={usage.quotas.resources.limit}
            />
            <QuotaProgressBar
              label="Productos"
              currentUsage={usage.quotas.products.currentUsage}
              limit={usage.quotas.products.limit}
            />
            <QuotaProgressBar
              label="Usuarios"
              currentUsage={usage.quotas.users.currentUsage}
              limit={usage.quotas.users.limit}
            />
          </CardContent>
        </Card>
      )}

      {plansQuery.data && (
        <PlanComparisonCards
          plans={plansQuery.data}
          currentPlanCode={planCode}
          onSelectPaidPlan={(plan) => setCheckoutPlan(plan)}
          onRequestCancelToFree={() => setCancelModalOpen(true)}
        />
      )}

      <PayPalSubscriptionCheckout
        plan={checkoutPlan}
        onClose={() => setCheckoutPlan(null)}
        onActivated={(planName) =>
          setBanner({
            type: 'success',
            text: `Suscripcion activada. Tu negocio ya opera con Plan ${planName}.`,
          })
        }
      />

      <Modal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cambiar a Plan Gratis"
        description="Tu historial completo de citas, clientes, ventas y configuracion se conservara intacto."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Al cancelar tu suscripcion actual volveras a las cuotas del Plan Gratis (60 citas/mes, 100 clientes, 30 productos). Ningun dato historico sera eliminado.
            </span>
          </div>

          <textarea
            className="w-full min-h-20 rounded-xl border border-[#D9DADC] bg-white px-3.5 py-2.5 text-sm text-[#2B2D31]"
            placeholder="Motivo opcional de cancelacion..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCancelModalOpen(false)}>
              Conservar plan actual
            </Button>
            <Button
              variant="danger"
              disabled={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
            >
              {cancelMutation.isPending
                ? 'Procesando...'
                : 'Confirmar downgrade a Gratis'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
