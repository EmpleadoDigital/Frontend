import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FUNDING,
  PayPalButtons,
  PayPalCVVField,
  PayPalCardFieldsProvider,
  PayPalExpiryField,
  PayPalNameField,
  PayPalNumberField,
  PayPalScriptProvider,
  usePayPalCardFields,
  usePayPalScriptReducer,
} from '@paypal/react-paypal-js';
import { AlertCircle, CreditCard, Lock } from 'lucide-react';
import { usePayPalSdkRoot } from '@/modules/payments/components/paypal-sdk-context';
import { usePayPalClientId } from '@/modules/payments/hooks/usePayPalClientId';
import { Button } from '@/shared/ui/Button';

interface PayPalCardCheckoutProps {
  amount: number;
  currency?: string;
  createOrder: () => Promise<string>;
  onApproveOrder: (orderId: string) => Promise<void>;
  onError?: (message: string) => void;
  submitLabel?: string;
  isProcessing?: boolean;
  processingText?: string;
}

interface WindowWithPayPal {
  paypal?: {
    CardFields?: (opts: {
      createOrder: () => Promise<string>;
      onApprove: (data: { orderID: string }) => void;
      onError: (err: Record<string, unknown>) => void;
    }) => {
      isEligible?: () => boolean;
    };
  };
}

const CARD_FIELD_STYLES = {
  input: {
    color: '#2B2D31',
    'font-size': '14px',
    'font-family': 'Inter, system-ui, sans-serif',
    padding: '10px 12px',
    border: '1px solid #D9DADC',
    borderRadius: '12px',
    boxShadow: 'none',
  },
  'input:focus': {
    border: '1px solid #2B2D31',
    boxShadow: '0 0 0 2px #FFC93C',
  },
  '.invalid': {
    color: '#DC2626',
    border: '1px solid #DC2626',
  },
};

function CardFieldsSubmitForm({
  submitLabel,
  submitting,
  setSubmitting,
  isApprovedRef,
  onBeforeSubmit,
  onError,
}: {
  submitLabel: string;
  submitting: boolean;
  setSubmitting: (value: boolean) => void;
  isApprovedRef: React.MutableRefObject<boolean>;
  onBeforeSubmit: () => void;
  onError?: (message: string) => void;
}) {
  const { cardFieldsForm, fields } = usePayPalCardFields();
  const [fieldsReady, setFieldsReady] = useState(false);

  const registeredCount = Object.keys(fields).length;

  useEffect(() => {
    if (!cardFieldsForm) return;
    let cancelled = false;

    const markReady = () => {
      if (!cancelled) {
        setFieldsReady(true);
      }
    };

    if (registeredCount >= 4) {
      void cardFieldsForm.getState().then(markReady).catch(() => undefined);
    }

    const fallbackTimer = window.setTimeout(markReady, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
    };
  }, [cardFieldsForm, registeredCount]);

  const handleCardSubmit = async () => {
    if (!cardFieldsForm || !fieldsReady) {
      return;
    }

    onBeforeSubmit();
    setSubmitting(true);
    try {
      const formState = await cardFieldsForm.getState();
      if (!formState.isFormValid) {
        onError?.(
          'Verifica el numero de tarjeta, vigencia, CVV y nombre del titular.',
        );
        setSubmitting(false);
        return;
      }
      await cardFieldsForm.submit();
    } catch {
      if (isApprovedRef.current) {
        return;
      }
      onError?.(
        'No se pudo procesar el pago con tarjeta. Verifica los datos e intenta nuevamente.',
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        {!fieldsReady && (
          <div className="absolute inset-0 z-10 flex flex-col justify-center gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4">
            <div className="space-y-2">
              <div className="h-3 w-28 animate-pulse rounded bg-[#D9DADC]" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-white border border-[#D9DADC]/70" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-32 animate-pulse rounded bg-[#D9DADC]" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-white border border-[#D9DADC]/70" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="h-10 animate-pulse rounded-xl bg-white border border-[#D9DADC]/70" />
              <div className="h-10 animate-pulse rounded-xl bg-white border border-[#D9DADC]/70" />
            </div>
            <p className="text-center text-[11px] font-medium text-[#2B2D31]/70">
              Preparando campos seguros de tarjeta...
            </p>
          </div>
        )}

        <div
          className={
            fieldsReady
              ? 'space-y-2.5 transition-opacity duration-200'
              : 'space-y-2.5 opacity-0 pointer-events-none'
          }
        >
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#2B2D31]/75">
              Titular de la tarjeta
            </label>
            <PayPalNameField
              placeholder="Nombre como aparece en la tarjeta"
              style={CARD_FIELD_STYLES}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#2B2D31]/75">
              Numero de tarjeta
            </label>
            <PayPalNumberField
              placeholder="0000 0000 0000 0000"
              style={CARD_FIELD_STYLES}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#2B2D31]/75">
                Vigencia
              </label>
              <PayPalExpiryField
                placeholder="MM/AA"
                style={CARD_FIELD_STYLES}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#2B2D31]/75">
                CVV
              </label>
              <PayPalCVVField placeholder="123" style={CARD_FIELD_STYLES} />
            </div>
          </div>
        </div>
      </div>

      <Button
        type="button"
        className="w-full"
        size="lg"
        disabled={!fieldsReady || submitting}
        onClick={() => void handleCardSubmit()}
      >
        <CreditCard className="h-4 w-4" />
        {!fieldsReady
          ? 'Cargando formulario...'
          : submitting
            ? 'Procesando pago...'
            : submitLabel}
      </Button>
    </div>
  );
}

function checkCardFieldsEligibility(isResolved: boolean): boolean {
  if (!isResolved || typeof window === 'undefined') {
    return false;
  }

  try {
    const pp = (window as unknown as WindowWithPayPal).paypal;
    const instance = pp?.CardFields?.({
      createOrder: () => Promise.resolve(''),
      onApprove: () => undefined,
      onError: () => undefined,
    });
    return Boolean(instance?.isEligible?.());
  } catch {
    return false;
  }
}

function CardPaymentExperience({
  amount,
  currency,
  createOrder,
  onApproveOrder,
  onError,
  submitLabel,
  isProcessing,
  processingText,
}: Required<
  Pick<
    PayPalCardCheckoutProps,
    | 'amount'
    | 'currency'
    | 'createOrder'
    | 'onApproveOrder'
    | 'submitLabel'
    | 'isProcessing'
    | 'processingText'
  >
> &
  Pick<PayPalCardCheckoutProps, 'onError'>) {
  const [{ isPending, isRejected, isResolved }] = usePayPalScriptReducer();
  const [submitting, setSubmitting] = useState(false);
  const approvedRef = useRef(false);

  const cardFieldsEligible = useMemo(
    () => checkCardFieldsEligibility(isResolved),
    [isResolved],
  );

  const handleApprove = async (orderId: string) => {
    setSubmitting(true);
    try {
      await onApproveOrder(orderId);
    } catch {
      // Errors are surfaced by onApproveOrder callers
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending) {
    return (
      <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] py-6 text-center space-y-2">
        <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#2B2D31]/20 border-t-[#FFC93C]" />
        <p className="text-xs font-medium text-[#2B2D31]/75">
          Cargando formulario seguro de tarjeta...
        </p>
      </div>
    );
  }

  if (isRejected) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          No se pudo inicializar el procesador de pagos. Verifica tu conexion e
          intenta nuevamente.
        </span>
      </div>
    );
  }

  const showOverlay = isProcessing || submitting;

  return (
    <div className="space-y-3">
      <div className="relative">
        {showOverlay && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-xl bg-white/90 backdrop-blur-[1px] px-4 text-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#2B2D31]/20 border-t-[#FFC93C]" />
            <p className="text-xs font-semibold text-[#2B2D31]">
              {processingText}
            </p>
          </div>
        )}

        {cardFieldsEligible ? (
          <PayPalCardFieldsProvider
            createOrder={createOrder}
            onApprove={(data) => {
              approvedRef.current = true;
              void handleApprove(data.orderID);
            }}
            onError={() => {
              if (approvedRef.current) {
                return;
              }
              setSubmitting(false);
              onError?.(
                'No se pudo procesar el pago con tarjeta. Verifica los datos e intenta nuevamente.',
              );
            }}
          >
            <CardFieldsSubmitForm
              submitLabel={submitLabel}
              submitting={showOverlay}
              setSubmitting={setSubmitting}
              isApprovedRef={approvedRef}
              onBeforeSubmit={() => {
                approvedRef.current = false;
              }}
              onError={onError}
            />
          </PayPalCardFieldsProvider>
        ) : (
          <div className="space-y-2">
            <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-3 py-2.5 text-xs text-[#2B2D31]/80 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-[#2B2D31]">
                <CreditCard className="h-4 w-4 text-[#2B2D31]" />
                Tarjeta de Debito o Credito
              </span>
              <span className="font-bold text-[#2B2D31]">
                ${amount.toFixed(2)} {currency}
              </span>
            </div>
            <PayPalButtons
              fundingSource={FUNDING.CARD}
              style={{
                layout: 'vertical',
                shape: 'rect',
                color: 'black',
                label: 'pay',
                tagline: false,
              }}
              disabled={showOverlay}
              createOrder={createOrder}
              onApprove={async (data) => {
                approvedRef.current = true;
                await handleApprove(data.orderID);
              }}
              onCancel={() => {
                setSubmitting(false);
                onError?.(
                  'Cancelaste el formulario de tarjeta antes de confirmar el pago.',
                );
              }}
              onError={() => {
                if (approvedRef.current) {
                  return;
                }
                setSubmitting(false);
                onError?.(
                  'No se pudo procesar el pago con tarjeta. Verifica los datos e intenta nuevamente.',
                );
              }}
            />
          </div>
        )}
      </div>

      <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#2B2D31]/60 text-center">
        <Lock className="h-3 w-3 shrink-0 text-[#2B2D31]" />
        Pago cifrado con tarjeta de debito o credito (Visa, Mastercard, Amex).
      </p>
    </div>
  );
}

export function PayPalCardCheckout({
  amount,
  currency = 'MXN',
  createOrder,
  onApproveOrder,
  onError,
  submitLabel,
  isProcessing = false,
  processingText = 'Confirmando pago...',
}: PayPalCardCheckoutProps) {
  const { clientId, isLoading } = usePayPalClientId();
  const { hasRootProvider, currency: rootCurrency } = usePayPalSdkRoot();

  if (isLoading) {
    return (
      <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] py-6 text-center space-y-2">
        <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#2B2D31]/20 border-t-[#FFC93C]" />
        <p className="text-xs font-medium text-[#2B2D31]/75">
          Inicializando pasarela de pago...
        </p>
      </div>
    );
  }

  if (!clientId) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          La pasarela de pagos aun no esta configurada en este entorno.
        </span>
      </div>
    );
  }

  const label =
    submitLabel || `Pagar $${amount.toFixed(2)} ${currency} con tarjeta`;

  const content = (
    <CardPaymentExperience
      amount={amount}
      currency={currency}
      createOrder={createOrder}
      onApproveOrder={onApproveOrder}
      onError={onError}
      submitLabel={label}
      isProcessing={isProcessing}
      processingText={processingText}
    />
  );

  if (hasRootProvider && rootCurrency === currency) {
    return content;
  }

  return (
    <PayPalScriptProvider
      options={{
        clientId,
        currency,
        intent: 'capture',
        components: 'buttons,card-fields',
        enableFunding: 'card',
        disableFunding: 'paylater,venmo,credit',
        locale: 'es_MX',
      }}
    >
      {content}
    </PayPalScriptProvider>
  );
}
