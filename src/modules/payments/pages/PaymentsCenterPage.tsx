import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  DollarSign,
  Send,
} from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { FeatureGate } from '@/modules/billing/components/FeatureGate';
import { PayPalCardCheckout } from '@/modules/payments/components/PayPalCardCheckout';
import {
  paymentsApi,
  type CreatePayPalOrderResponse,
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
  const [generatedOrder, setGeneratedOrder] =
    useState<CreatePayPalOrderResponse | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [capturingCard, setCapturingCard] = useState(false);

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
      setFeedback({
        type: 'success',
        text: 'Pago manual registrado correctamente.',
      });
      void queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo registrar el pago.'));
    },
  });

  const paypalOrderMutation = useMutation({
    mutationFn: (appointmentId: string) =>
      paymentsApi.createPayPalOrder({ appointmentId }),
    onSuccess: (data) => {
      setGeneratedOrder(data);
      setCopied(false);
      setError(null);
      setFeedback(null);
      void queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        text: extractApiErrorMessage(
          err,
          'No se pudo generar la orden de PayPal Sandbox.',
        ),
      });
    },
  });

  const reminderMutation = useMutation({
    mutationFn: (appointmentId: string) =>
      paymentsApi.sendReminder(appointmentId, { includePayPalLink: true }),
    onSuccess: (res) => {
      setFeedback({
        type: 'success',
        text: `Recordatorio enviado por WhatsApp a ${res.customerPhone} (${res.paymentUrl}).`,
      });
      void queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        text: extractApiErrorMessage(
          err,
          'No se pudo enviar el recordatorio por WhatsApp.',
        ),
      });
    },
  });

  const pending = pendingQuery.data ?? [];
  const totalPending = pending.reduce((acc, p) => acc + p.balanceDue, 0);

  return (
    <FeatureGate
      feature="payment_reminders"
      requiredPlanLabel="Plan Pro"
      title="Centro de Cobranza y Adeudos"
      description="Controla saldos pendientes, genera links PayPal Sandbox, registra abonos manuales y envia recordatorios de cobro por WhatsApp."
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#2B2D31]">
              Centro de Cobranza
            </h1>
            <p className="mt-0.5 text-sm text-[#2B2D31]/65">
              Citas con saldo pendiente, enlaces PayPal Sandbox y recordatorios por WhatsApp.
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

        {feedback && (
          <div
            className={
              feedback.type === 'success'
                ? 'rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800'
                : 'rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700'
            }
          >
            {feedback.text}
          </div>
        )}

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
                    className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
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
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={paypalOrderMutation.isPending}
                        onClick={() =>
                          paypalOrderMutation.mutate(item.appointmentId)
                        }
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        Cobrar tarjeta
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={reminderMutation.isPending}
                        onClick={() =>
                          reminderMutation.mutate(item.appointmentId)
                        }
                      >
                        <Send className="h-3.5 w-3.5" />
                        Enviar WhatsApp
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelected(item);
                          setAmount(String(item.balanceDue));
                          setError(null);
                        }}
                      >
                        Pago manual
                      </Button>
                    </div>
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
                      <th className="py-2 pr-4 font-semibold">Estado</th>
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
                        <td className="py-2.5 pr-4">
                          <Badge
                            variant={
                              rec.status === 'PAID'
                                ? 'success'
                                : rec.status === 'PENDING'
                                  ? 'warning'
                                  : 'danger'
                            }
                          >
                            {rec.status}
                          </Badge>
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

      <Modal
        open={Boolean(generatedOrder)}
        onClose={() => {
          setError(null);
          setCapturingCard(false);
          setGeneratedOrder(null);
        }}
        title="Cobro con Tarjeta"
        description="Cobra al instante con tarjeta de debito o credito o comparte el enlace de pago con tu cliente."
      >
        {generatedOrder && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#2B2D31]/65">Monto a cobrar</span>
                <span className="font-bold text-[#2B2D31]">
                  ${generatedOrder.amount.toFixed(2)} {generatedOrder.currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#2B2D31]/65">Referencia de orden</span>
                <span className="font-mono font-semibold text-[#2B2D31]">
                  {generatedOrder.paypalOrderId}
                </span>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            <PayPalCardCheckout
              amount={generatedOrder.amount}
              currency={generatedOrder.currency || 'MXN'}
              isProcessing={capturingCard}
              processingText="Confirmando pago con tarjeta..."
              createOrder={async () => generatedOrder.paypalOrderId}
              onApproveOrder={async (orderId) => {
                setCapturingCard(true);
                try {
                  await paymentsApi.capturePayPalOrder(orderId);
                  setError(null);
                  setGeneratedOrder(null);
                  setFeedback({
                    type: 'success',
                    text: 'Pago con tarjeta confirmado correctamente.',
                  });
                  void queryClient.invalidateQueries({ queryKey: ['payments'] });
                } catch (err) {
                  setError(
                    extractApiErrorMessage(
                      err,
                      'No se pudo confirmar el pago con tarjeta.',
                    ),
                  );
                } finally {
                  setCapturingCard(false);
                }
              }}
              onError={setError}
            />

            <div className="space-y-1.5 border-t border-[#D9DADC]/70 pt-3">
              <Label>O compartir enlace publico (/pay/:paymentId)</Label>
              <div className="flex gap-2">
                <Input value={generatedOrder.publicUrl} readOnly />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard.writeText(generatedOrder.publicUrl);
                    setCopied(true);
                  }}
                >
                  <Copy className="h-4 w-4" />
                  {copied ? 'Copiado' : 'Copiar'}
                </Button>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <Button
                variant="outline"
                onClick={() => {
                  setError(null);
                  setCapturingCard(false);
                  setGeneratedOrder(null);
                }}
              >
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </FeatureGate>
  );
}
