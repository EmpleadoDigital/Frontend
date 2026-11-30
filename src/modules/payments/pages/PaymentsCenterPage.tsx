import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, CreditCard, DollarSign } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { FeatureGate } from '@/modules/billing/components/FeatureGate';
import {
  paymentsApi,
  type PendingPaymentItem,
} from '@/modules/payments/services/payments.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

export function PaymentsCenterPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<PendingPaymentItem | null>(null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  const pendingQuery = useQuery({
    queryKey: ['payments', 'pending'],
    queryFn: paymentsApi.listPending,
  });

  const recordsQuery = useQuery({
    queryKey: ['payments', 'records'],
    queryFn: paymentsApi.listRecords,
  });

  const manualMutation = useMutation({
    mutationFn: () =>
      paymentsApi.registerManual({
        appointmentId: selected!.appointmentId,
        amount: Number(amount),
      }),
    onSuccess: () => {
      setSelected(null);
      setAmount('');
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo registrar el pago.'));
    },
  });

  const pending = pendingQuery.data ?? [];
  const totalPending = pending.reduce((acc, p) => acc + p.balanceDue, 0);

  return (
    <FeatureGate
      feature="payment_reminders"
      requiredPlanLabel="Plan Pro"
      title="Centro de Cobranza y Adeudos"
      description="Controla saldos pendientes, registra abonos manuales al instante y envia recordatorios de cobro."
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#2B2D31]">
              Centro de Cobranza
            </h1>
            <p className="mt-0.5 text-sm text-[#2B2D31]/65">
              Citas con saldo pendiente y registro de pagos capturados.
            </p>
          </div>
          <div className="rounded-2xl bg-[#2B2D31] px-4 py-2.5 text-white flex items-center gap-3">
            <DollarSign className="h-5 w-5 text-[#FFC93C]" />
            <div>
              <p className="text-[10px] uppercase tracking-wide text-[#D9DADC]/70">
                Total por cobrar
              </p>
              <p className="text-base font-extrabold text-[#FFC93C]">
                ${totalPending.toFixed(2)} MXN
              </p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#FFC93C]" />
              Adeudos Pendientes ({pending.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingQuery.isLoading ? (
              <p className="py-6 text-sm text-[#2B2D31]/60">
                Cargando adeudos...
              </p>
            ) : pending.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                <p className="text-sm font-semibold text-[#2B2D31]">
                  No tienes adeudos pendientes
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pending.map((item) => (
                  <div
                    key={item.appointmentId}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#2B2D31]">
                          {item.customerName}
                        </span>
                        <Badge
                          variant={
                            item.paymentStatus === 'PARTIAL'
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {item.paymentStatus === 'PARTIAL'
                            ? 'Abono parcial'
                            : 'Sin pago'}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#2B2D31]/70 mt-0.5">
                        {item.serviceName} · Saldo:{' '}
                        <strong>${item.balanceDue.toFixed(2)} MXN</strong> (Total
                        ${item.priceTotal.toFixed(2)})
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelected(item);
                        setAmount(String(item.balanceDue));
                        setError(null);
                      }}
                    >
                      Registrar pago manual
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Historial de Pagos Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            {(recordsQuery.data?.length ?? 0) === 0 ? (
              <p className="text-sm text-[#2B2D31]/60">
                Aun no hay pagos registrados.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#D9DADC] text-[#2B2D31]/60 uppercase">
                      <th className="py-2 pr-4 font-semibold">Cliente</th>
                      <th className="py-2 pr-4 font-semibold">Monto</th>
                      <th className="py-2 pr-4 font-semibold">Metodo</th>
                      <th className="py-2 font-semibold">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9DADC]/60">
                    {recordsQuery.data?.map((rec) => (
                      <tr key={rec.id}>
                        <td className="py-2.5 pr-4 font-semibold">
                          {rec.customer?.fullName || 'Cliente'}
                        </td>
                        <td className="py-2.5 pr-4 font-mono font-bold">
                          ${rec.amount.toFixed(2)} {rec.currency}
                        </td>
                        <td className="py-2.5 pr-4">
                          <Badge variant="outline">{rec.provider}</Badge>
                        </td>
                        <td className="py-2.5 text-[#2B2D31]/70">
                          {new Date(rec.createdAt).toLocaleString('es-MX')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Registrar pago manual"
        description={
          selected
            ? `${selected.customerName} — Saldo pendiente: $${selected.balanceDue.toFixed(2)} MXN`
            : undefined
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            manualMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label>Monto recibido (MXN)</Label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelected(null)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={manualMutation.isPending}>
              {manualMutation.isPending ? 'Registrando...' : 'Confirmar pago'}
            </Button>
          </div>
        </form>
      </Modal>
    </FeatureGate>
  );
}
