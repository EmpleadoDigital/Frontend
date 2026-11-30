import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Megaphone,
  Play,
  XCircle,
} from 'lucide-react';
import { copilotApi } from '@/modules/copilot/services/copilot.api';
import type {
  CopilotActionPlan,
  CopilotExecutionSummary,
  CopilotPlanPayload,
} from '@/modules/copilot/types/copilot.types';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/ui/Card';

interface CopilotActionPlanCardProps {
  plan: CopilotActionPlan;
  executionResult?: CopilotExecutionSummary;
  onExecuted?: (planId: string, result: CopilotExecutionSummary) => void;
  resultsSlot?: React.ReactNode;
}

export function CopilotActionPlanCard({
  plan,
  executionResult,
  onExecuted,
  resultsSlot,
}: CopilotActionPlanCardProps) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<CopilotPlanPayload>(
    () => plan.planPayloadJson,
  );

  const isPending = plan.status === 'PENDING_APPROVAL';

  const executeMutation = useMutation({
    mutationFn: () =>
      copilotApi.executePlan(plan.id, {
        confirmations: (draft.confirmations ?? []).map((c) => ({
          appointmentId: c.appointmentId,
          messageText: c.messageText,
          includeLocationPin: c.includeLocationPin,
          selected: c.selected,
        })),
        payments: (draft.payments ?? []).map((p) => ({
          appointmentId: p.appointmentId,
          customerId: p.customerId,
          messageText: p.messageText,
          includePaypalLink: p.includePaypalLink,
          selected: p.selected,
        })),
        promotions: (draft.promotions ?? []).map((pr) => ({
          title: pr.title,
          messageTemplate: pr.messageTemplate,
          selected: pr.selected,
          recipients: pr.recipients.map((r) => ({
            customerId: r.customerId,
            selected: r.selected,
          })),
        })),
      }),
    onSuccess: (res) => {
      onExecuted?.(plan.id, res.results);
      void queryClient.invalidateQueries({ queryKey: ['copilot'] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => copilotApi.rejectPlan(plan.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['copilot'] });
    },
  });

  const statusBadge =
    plan.status === 'EXECUTED'
      ? { label: 'Ejecutado', variant: 'success' as const }
      : plan.status === 'PARTIALLY_APPROVED'
        ? { label: 'Parcialmente aprobado', variant: 'brand' as const }
        : plan.status === 'REJECTED'
          ? { label: 'Rechazado', variant: 'danger' as const }
          : { label: 'Pendiente de aprobacion', variant: 'warning' as const };

  return (
    <Card className="border-2 border-[#D9DADC] bg-white overflow-hidden">
      <CardHeader className="bg-[#F6F7F9] border-b border-[#D9DADC]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-sm">
            Borrador de Plan de Accion
          </CardTitle>
          <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 pt-4">
        {/* Bloque Confirmaciones */}
        {(draft.confirmations?.length ?? 0) > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#2B2D31]">
              <CalendarCheck2 className="h-4 w-4 text-[#2B2D31]" />
              Confirmaciones de Cita ({draft.confirmations.length})
            </div>
            <div className="space-y-2.5">
              {draft.confirmations.map((item, idx) => (
                <div
                  key={item.appointmentId}
                  className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-[#2B2D31] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        disabled={!isPending}
                        onChange={(e) => {
                          const next = [...draft.confirmations];
                          next[idx] = { ...item, selected: e.target.checked };
                          setDraft({ ...draft, confirmations: next });
                        }}
                        className="h-4 w-4 accent-[#2B2D31]"
                      />
                      {item.customerName} — {item.serviceName}
                    </label>
                    <button
                      type="button"
                      disabled={!isPending}
                      onClick={() => {
                        const next = [...draft.confirmations];
                        next[idx] = {
                          ...item,
                          includeLocationPin: !item.includeLocationPin,
                        };
                        setDraft({ ...draft, confirmations: next });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D9DADC] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#2B2D31] cursor-pointer disabled:opacity-50"
                    >
                      <MapPin className="h-3 w-3 text-[#FFC93C]" />
                      {item.includeLocationPin ? 'Con pin Maps' : 'Sin pin'}
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    disabled={!isPending}
                    value={item.messageText}
                    onChange={(e) => {
                      const next = [...draft.confirmations];
                      next[idx] = { ...item, messageText: e.target.value };
                      setDraft({ ...draft, confirmations: next });
                    }}
                    className="w-full rounded-lg border border-[#D9DADC] bg-white px-3 py-2 text-xs text-[#2B2D31] focus:outline-none focus:ring-2 focus:ring-[#FFC93C]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bloque Pagos */}
        {(draft.payments?.length ?? 0) > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#2B2D31]">
              <CreditCard className="h-4 w-4 text-[#2B2D31]" />
              Recordatorios de Cobro ({draft.payments.length})
            </div>
            <div className="space-y-2.5">
              {draft.payments.map((item, idx) => (
                <div
                  key={`${item.customerId}-${idx}`}
                  className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs font-bold text-[#2B2D31] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        disabled={!isPending}
                        onChange={(e) => {
                          const next = [...draft.payments];
                          next[idx] = { ...item, selected: e.target.checked };
                          setDraft({ ...draft, payments: next });
                        }}
                        className="h-4 w-4 accent-[#2B2D31]"
                      />
                      {item.customerName}
                    </label>
                    <Badge variant="brand">
                      ${item.amount} {item.currency}
                    </Badge>
                  </div>
                  <textarea
                    rows={2}
                    disabled={!isPending}
                    value={item.messageText}
                    onChange={(e) => {
                      const next = [...draft.payments];
                      next[idx] = { ...item, messageText: e.target.value };
                      setDraft({ ...draft, payments: next });
                    }}
                    className="w-full rounded-lg border border-[#D9DADC] bg-white px-3 py-2 text-xs text-[#2B2D31] focus:outline-none focus:ring-2 focus:ring-[#FFC93C]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bloque Promociones */}
        {(draft.promotions?.length ?? 0) > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#2B2D31]">
              <Megaphone className="h-4 w-4 text-[#2B2D31]" />
              Promociones Sugeridas ({draft.promotions.length})
            </div>
            {draft.promotions.map((promo, idx) => (
              <div
                key={`${promo.title}-${idx}`}
                className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-3 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#2B2D31] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={promo.selected}
                      disabled={!isPending}
                      onChange={(e) => {
                        const next = [...draft.promotions];
                        next[idx] = { ...promo, selected: e.target.checked };
                        setDraft({ ...draft, promotions: next });
                      }}
                      className="h-4 w-4 accent-[#2B2D31]"
                    />
                    {promo.title}
                  </label>
                  <Badge variant="outline">
                    {promo.recipients.filter((r) => r.selected).length}{' '}
                    destinatarios
                  </Badge>
                </div>
                <textarea
                  rows={2}
                  disabled={!isPending}
                  value={promo.messageTemplate}
                  onChange={(e) => {
                    const next = [...draft.promotions];
                    next[idx] = { ...promo, messageTemplate: e.target.value };
                    setDraft({ ...draft, promotions: next });
                  }}
                  className="w-full rounded-lg border border-[#D9DADC] bg-white px-3 py-2 text-xs text-[#2B2D31] focus:outline-none focus:ring-2 focus:ring-[#FFC93C]"
                />
              </div>
            ))}
          </div>
        )}

        {/* Bloques restringidos por Plan */}
        {(draft.blockedByPlan?.length ?? 0) > 0 && (
          <div className="space-y-2">
            {draft.blockedByPlan.map((b) => (
              <div
                key={b.block}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#FFC93C] bg-[#FFC93C]/15 p-3"
              >
                <div className="flex items-center gap-2 text-xs text-[#2B2D31]">
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>{b.reason}</span>
                </div>
                <Link to="/settings/billing">
                  <Button size="sm">Subir a Pro</Button>
                </Link>
              </div>
            ))}
          </div>
        )}

        {executionResult && resultsSlot}
      </CardContent>

      {isPending && (
        <CardFooter className="justify-end gap-2.5 bg-[#F6F7F9]">
          <Button
            variant="outline"
            size="sm"
            disabled={rejectMutation.isPending || executeMutation.isPending}
            onClick={() => rejectMutation.mutate()}
          >
            <XCircle className="h-4 w-4" />
            Rechazar
          </Button>
          <Button
            size="sm"
            disabled={executeMutation.isPending || rejectMutation.isPending}
            onClick={() => executeMutation.mutate()}
          >
            <Play className="h-4 w-4" />
            {executeMutation.isPending
              ? 'Ejecutando envios...'
              : 'Autorizar y Ejecutar'}
          </Button>
        </CardFooter>
      )}

      {!isPending && !executionResult && (
        <CardFooter className="bg-[#F6F7F9] text-xs text-[#2B2D31]/70">
          <CheckCircle2 className="h-4 w-4 mr-1.5 text-emerald-600" />
          Estado final: {statusBadge.label}
        </CardFooter>
      )}
    </Card>
  );
}
