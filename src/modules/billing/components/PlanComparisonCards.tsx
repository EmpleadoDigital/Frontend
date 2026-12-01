import { Check, Crown, Lock } from 'lucide-react';
import type { PlanCode, PlanDefinition } from '@/modules/billing/services/plans.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { cn } from '@/shared/lib/utils';

interface PlanComparisonCardsProps {
  plans: PlanDefinition[];
  currentPlanCode: PlanCode;
  onSelectPaidPlan: (plan: PlanDefinition) => void;
  onRequestCancelToFree: () => void;
}

export function PlanComparisonCards({
  plans,
  currentPlanCode,
  onSelectPaidPlan,
  onRequestCancelToFree,
}: PlanComparisonCardsProps) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {plans.map((plan) => {
        const isCurrent = currentPlanCode === plan.code;
        const isPro = plan.code === 'PRO';
        const isFree = plan.code === 'FREE';

        return (
          <Card
            key={plan.id}
            className={cn(
              'flex flex-col justify-between transition-all',
              isCurrent
                ? 'border-2 border-[#FFC93C] shadow-md'
                : isPro
                  ? 'border border-[#2B2D31] bg-[#2B2D31] text-white shadow-lg'
                  : 'border-[#D9DADC]',
            )}
          >
            <div>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle
                    className={cn(
                      'flex items-center gap-1.5',
                      isPro && !isCurrent ? 'text-white' : 'text-[#2B2D31]',
                    )}
                  >
                    {isPro && <Crown className="h-4 w-4 text-[#FFC93C]" />}
                    {plan.name}
                  </CardTitle>
                  {isCurrent ? (
                    <Badge variant="brand">Plan activo</Badge>
                  ) : isPro ? (
                    <Badge variant="brand">Recomendado</Badge>
                  ) : null}
                </div>

                <div className="mt-3">
                  <p
                    className={cn(
                      'text-3xl font-extrabold',
                      isPro && !isCurrent ? 'text-white' : 'text-[#2B2D31]',
                    )}
                  >
                    ${plan.monthlyPriceMxn}{' '}
                    <span
                      className={cn(
                        'text-xs font-normal',
                        isPro && !isCurrent
                          ? 'text-[#D9DADC]/70'
                          : 'text-[#2B2D31]/60',
                      )}
                    >
                      MXN / mes
                    </span>
                  </p>
                  {plan.setupFeeMxn > 0 && (
                    <p
                      className={cn(
                        'text-[11px] font-medium mt-0.5',
                        isPro && !isCurrent
                          ? 'text-[#FFC93C]'
                          : 'text-[#2B2D31]/70',
                      )}
                    >
                      + ${plan.setupFeeMxn} MXN pago inicial unico
                    </p>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-2.5">
                <ul
                  className={cn(
                    'space-y-2 text-xs',
                    isPro && !isCurrent ? 'text-[#D9DADC]' : 'text-[#2B2D31]/80',
                  )}
                >
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>
                      {plan.maxAppointmentsMonth === null
                        ? 'Citas mensuales ilimitadas'
                        : `Hasta ${plan.maxAppointmentsMonth} citas / mes`}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>
                      {plan.maxCustomers === null
                        ? 'Clientes y productos ilimitados'
                        : `Hasta ${plan.maxCustomers} clientes · ${plan.maxProducts ?? 0} productos`}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>
                      {plan.maxResources} recursos · {plan.maxUsers}{' '}
                      {plan.maxUsers === 1 ? 'usuario' : 'usuarios'}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.maxAiRequestsMonth > 0 ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 opacity-45 shrink-0" />
                    )}
                    <span>
                      {plan.maxAiRequestsMonth} ordenes Copiloto Gemini / mes
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.features.whatsapp_automation ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 opacity-45 shrink-0" />
                    )}
                    <span>Meta WhatsApp Cloud API + Inbox</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.features.google_calendar ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 opacity-45 shrink-0" />
                    )}
                    <span>Google Calendar Bidireccional</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.features.payment_reminders ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 opacity-45 shrink-0" />
                    )}
                    <span>Cobranza PayPal, Campanas y Staff</span>
                  </li>
                </ul>
              </CardContent>
            </div>

            <div className="p-5 pt-0">
              {isCurrent ? (
                <Button variant="outline" className="w-full" disabled>
                  Plan activo
                </Button>
              ) : isFree ? (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={onRequestCancelToFree}
                >
                  Cambiar a Plan Gratis
                </Button>
              ) : (
                <Button
                  variant="primary"
                  className="w-full font-bold bg-[#FFC93C] text-[#2B2D31] hover:bg-[#F2B71C]"
                  onClick={() => onSelectPaidPlan(plan)}
                >
                  Contratar {plan.name} con PayPal
                </Button>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
