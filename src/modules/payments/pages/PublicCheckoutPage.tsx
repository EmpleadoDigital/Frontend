import { useEffect, useRef, useState } from 'react';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Lock,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { useParams, useSearchParams } from 'react-router-dom';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { paymentsApi } from '@/modules/payments/services/payments.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID?.trim() || '';

export function PublicCheckoutPage() {
  const { paymentId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [capturedOrderId, setCapturedOrderId] = useState<string | null>(null);
  const autoCaptureTriggered = useRef(false);

  const returnStatus = searchParams.get('status');
  const returnToken = searchParams.get('token');

  const summaryQuery = useQuery({
    queryKey: ['public-payment', paymentId],
    queryFn: () => paymentsApi.getPublicSummary(paymentId),
    enabled: Boolean(paymentId),
    retry: false,
  });

  const captureMutation = useMutation({
    mutationFn: (paypalOrderId: string) =>
      paymentsApi.capturePayPalOrder(paypalOrderId),
    onSuccess: (res) => {
      setCapturedOrderId(res.paypalCaptureId);
      setCheckoutError(null);
      void queryClient.invalidateQueries({
        queryKey: ['public-payment', paymentId],
      });
    },
    onError: (err) => {
      setCheckoutError(
        extractApiErrorMessage(
          err,
          'No se pudo confirmar la captura del pago en PayPal Sandbox.',
        ),
      );
    },
  });

  useEffect(() => {
    const summary = summaryQuery.data;
    if (
      !summary ||
      summary.status !== 'PENDING' ||
      autoCaptureTriggered.current
    ) {
      return;
    }

    const orderToCapture = returnToken || (returnStatus === 'approved' ? summary.paypalOrderId : null);
    if (returnStatus === 'approved' && orderToCapture) {
      autoCaptureTriggered.current = true;
      captureMutation.mutate(orderToCapture);
    }
  }, [summaryQuery.data, returnStatus, returnToken, captureMutation]);

  const summary = summaryQuery.data;
  const isPaid = summary?.status === 'PAID' || Boolean(capturedOrderId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2B2D31] via-[#232529] to-[#1A1C1F] px-4 py-6 sm:py-10 flex items-center justify-center">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between text-white px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFC93C] text-[#2B2D31] font-extrabold text-sm shadow-md">
              ED
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">
                {summary?.business.name || 'Empleado Digital'}
              </p>
              <p className="text-[11px] text-[#D9DADC]/70">
                Checkout seguro · PayPal Sandbox
              </p>
            </div>
          </div>
          <Badge variant="brand" className="text-[10px]">
            <Lock className="h-3 w-3 mr-1" />
            HTTPS
          </Badge>
        </div>

        <Card className="border-[#D9DADC]/30 shadow-2xl overflow-hidden">
          {summaryQuery.isLoading ? (
            <CardContent className="py-12 text-center space-y-3">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#2B2D31]/20 border-t-[#FFC93C]" />
              <p className="text-sm font-medium text-[#2B2D31]/70">
                Cargando detalles de tu cobro...
              </p>
            </CardContent>
          ) : summaryQuery.isError || !summary ? (
            <CardContent className="py-10 text-center space-y-3">
              <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
              <h1 className="text-lg font-bold text-[#2B2D31]">
                Enlace de pago no encontrado
              </h1>
              <p className="text-xs text-[#2B2D31]/65">
                {extractApiErrorMessage(
                  summaryQuery.error,
                  'El enlace de pago no existe o ya no esta disponible.',
                )}
              </p>
            </CardContent>
          ) : isPaid ? (
            <>
              <div className="bg-emerald-600 px-6 py-5 text-white text-center space-y-1.5">
                <CheckCircle2 className="mx-auto h-10 w-10 text-white" />
                <h1 className="text-lg font-extrabold">Pago Confirmado</h1>
                <p className="text-xs text-emerald-50">
                  Tu pago fue acreditado correctamente en {summary.business.name}.
                </p>
              </div>
              <CardContent className="pt-5 space-y-4">
                <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#2B2D31]/65">Referencia</span>
                    <span className="font-mono font-semibold text-[#2B2D31]">
                      {summary.paymentId}
                    </span>
                  </div>
                  {capturedOrderId && (
                    <div className="flex justify-between">
                      <span className="text-[#2B2D31]/65">Captura PayPal</span>
                      <span className="font-mono font-semibold text-[#2B2D31]">
                        {capturedOrderId}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#2B2D31]/65">Servicio</span>
                    <span className="font-semibold text-[#2B2D31]">
                      {summary.appointment?.serviceName || 'Liquidacion de cita'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#2B2D31]/65">Monto pagado</span>
                    <span className="font-extrabold text-sm text-[#2B2D31]">
                      ${summary.amount.toFixed(2)} {summary.currency}
                    </span>
                  </div>
                  {summary.paidAt && (
                    <div className="flex justify-between">
                      <span className="text-[#2B2D31]/65">Fecha</span>
                      <span className="text-[#2B2D31]">
                        {new Date(summary.paidAt).toLocaleString('es-MX')}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#2B2D31]/60">
                  <Receipt className="h-3.5 w-3.5 text-emerald-600" />
                  Comprobante en modo solo lectura. Puedes cerrar esta ventana.
                </div>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader className="bg-[#F6F7F9] border-b border-[#D9DADC]/70">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">Resumen de tu Cita</CardTitle>
                  <Badge variant="warning">Pendiente de pago</Badge>
                </div>
                <p className="text-3xl font-extrabold text-[#2B2D31] mt-2">
                  ${summary.amount.toFixed(2)}{' '}
                  <span className="text-xs font-semibold text-[#2B2D31]/60">
                    {summary.currency}
                  </span>
                </p>
              </CardHeader>

              <CardContent className="pt-5 space-y-4">
                <div className="rounded-xl border border-[#D9DADC] bg-white p-3.5 space-y-2 text-xs">
                  {summary.customerName && (
                    <div className="flex justify-between gap-2">
                      <span className="text-[#2B2D31]/60">Cliente</span>
                      <span className="font-semibold text-[#2B2D31] text-right">
                        {summary.customerName}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-[#2B2D31]/60">Servicio</span>
                    <span className="font-semibold text-[#2B2D31] text-right">
                      {summary.appointment?.serviceName || 'Servicio agendado'}
                    </span>
                  </div>
                  {summary.appointment?.startAt && (
                    <div className="flex justify-between gap-2 items-center">
                      <span className="text-[#2B2D31]/60 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Fecha
                      </span>
                      <span className="font-medium text-[#2B2D31] text-right">
                        {new Date(summary.appointment.startAt).toLocaleString(
                          'es-MX',
                          {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          },
                        )}
                      </span>
                    </div>
                  )}
                </div>

                {returnStatus === 'cancelled' && !checkoutError && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
                    El pago fue cancelado en PayPal. Puedes intentarlo de nuevo cuando estes listo.
                  </div>
                )}

                {checkoutError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
                    {checkoutError}
                  </div>
                )}

                {captureMutation.isPending ? (
                  <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] py-5 text-center space-y-2">
                    <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#2B2D31]/20 border-t-[#FFC93C]" />
                    <p className="text-xs font-semibold text-[#2B2D31]">
                      Confirmando pago con PayPal Sandbox...
                    </p>
                  </div>
                ) : PAYPAL_CLIENT_ID && summary.paypalOrderId ? (
                  <div className="space-y-2">
                    <PayPalScriptProvider
                      options={{
                        clientId: PAYPAL_CLIENT_ID,
                        currency: summary.currency || 'MXN',
                        intent: 'capture',
                      }}
                    >
                      <PayPalButtons
                        style={{
                          layout: 'vertical',
                          shape: 'rect',
                          label: 'pay',
                        }}
                        createOrder={async () => summary.paypalOrderId!}
                        onApprove={async (data) => {
                          await captureMutation.mutateAsync(data.orderID);
                        }}
                        onCancel={() => {
                          setCheckoutError(
                            'Cancelaste la ventana de PayPal antes de confirmar el pago.',
                          );
                        }}
                        onError={() => {
                          setCheckoutError(
                            'Ocurrio un error al cargar o procesar PayPal Sandbox.',
                          );
                        }}
                      />
                    </PayPalScriptProvider>
                  </div>
                ) : summary.approvalUrl ? (
                  <a
                    href={summary.approvalUrl}
                    rel="noreferrer"
                    className="block"
                  >
                    <Button className="w-full" size="lg">
                      <ExternalLink className="h-4 w-4" />
                      Pagar con PayPal Sandbox
                    </Button>
                  </a>
                ) : (
                  <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-3 text-xs text-[#2B2D31]/70 text-center">
                    Este cobro aun no tiene una orden PayPal Sandbox generada. Solicita un nuevo enlace al negocio.
                  </div>
                )}

                <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-[#2B2D31]/55">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2B2D31]" />
                  Transaccion verificada por PayPal REST API v2 (Sandbox MXN)
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
