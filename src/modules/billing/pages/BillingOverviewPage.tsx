import { useQuery } from '@tanstack/react-query';
import { Check, Lock } from 'lucide-react';
import { QuotaProgressBar } from '@/modules/billing/components/QuotaProgressBar';
import { usePlanAccess } from '@/modules/billing/hooks/usePlanAccess';
import { plansApi } from '@/modules/billing/services/plans.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/Card';

export function BillingOverviewPage() {
  const { usage } = usePlanAccess();
  const plansQuery = useQuery({
    queryKey: ['plans'],
    queryFn: plansApi.getPlans,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2B2D31]">
          Planes, Cuotas y Membresia
        </h1>
        <p className="mt-1 text-sm text-[#2B2D31]/65">
          Consulta tu consumo actual y compara las capacidades de cada plan.
        </p>
      </div>

      {usage && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Consumo del periodo actual</CardTitle>
                <CardDescription>
                  Plan activo: {usage.plan.name} ({usage.plan.code})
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

      <div className="grid gap-5 md:grid-cols-3">
        {plansQuery.data?.map((plan) => {
          const isCurrent = usage?.plan.code === plan.code;
          return (
            <Card
              key={plan.id}
              className={
                isCurrent ? 'border-2 border-[#FFC93C] shadow-md' : undefined
              }
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{plan.name}</CardTitle>
                  {isCurrent && <Badge variant="brand">Actual</Badge>}
                </div>
                <p className="text-2xl font-extrabold text-[#2B2D31] mt-2">
                  ${plan.monthlyPriceMxn}{' '}
                  <span className="text-xs font-normal text-[#2B2D31]/60">
                    MXN / mes
                  </span>
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2 text-xs text-[#2B2D31]/80">
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    {plan.maxAiRequestsMonth} ordenes IA / mes
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.features.whatsapp_automation ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[#2B2D31]/40" />
                    )}
                    Meta WhatsApp Cloud API + Inbox
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.features.payment_reminders ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[#2B2D31]/40" />
                    )}
                    Cobranza PayPal y Campanas Pro
                  </li>
                </ul>
                <Button
                  variant={isCurrent ? 'outline' : 'primary'}
                  className="w-full"
                  disabled={isCurrent}
                >
                  {isCurrent ? 'Plan activo' : `Elegir ${plan.name}`}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
