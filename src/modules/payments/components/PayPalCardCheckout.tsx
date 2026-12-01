import { useMemo, useState } from 'react';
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
import { usePayPalClientId } from '@/modules/payments/hooks/usePayPalClientId';
import { Button } from '@/shared/ui/Button';

interface PayPalCardCheckoutProps {
  amount: number;
  currency?: string;
  createOrder: () => Promise<string>;
  onApproveOrder: (orderId: string) => Promise<void>;
  onError?: (message: string) => void;
  submitLabel?: string;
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
  },
  '.invalid': {
    color: '#DC2626',
  },
};

function CardFieldsSubmitForm({
  submitLabel,
  submitting,
  setSubmitting,
  onError,
}: {
  submitLabel: string;
  submitting: boolean;
  setSubmitting: (value: boolean) => void;
  onError?: (message: string) => void;
}) {
  const { cardFieldsForm } = usePayPalCardFields();

  const handleCardSubmit = async () => {
    if (!cardFieldsForm) {
      onError?.('El formulario de tarjeta aun esta inicializando.');
      return;
    }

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
      onError?.(
        'No se pudo procesar la tarjeta en PayPal Sandbox. Verifica los datos de prueba.',
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#2B2D31]/75">
          Titular de la tarjeta
        </label>
        <div className="rounded-xl border border-[#D9DADC] bg-white px-1 py-0.5 focus-within:border-[#2B2D31] focus-within:ring-2 focus-within:ring-[#FFC93C]">
          <PayPalNameField
            placeholder="Nombre como aparece en la tarjeta"
            style={CARD_FIELD_STYLES}
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#2B2D31]/75">
          Numero de tarjeta
        </label>
        <div className="rounded-xl border border-[#D9DADC] bg-white px-1 py-0.5 focus-within:border-[#2B2D31] focus-within:ring-2 focus-within:ring-[#FFC93C]">
          <PayPalNumberField
            placeholder="4000 0000 0000 0000"
            style={CARD_FIELD_STYLES}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#2B2D31]/75">
            Vigencia
          </label>
          <div className="rounded-xl border border-[#D9DADC] bg-white px-1 py-0.5 focus-within:border-[#2B2D31] focus-within:ring-2 focus-within:ring-[#FFC93C]">
            <PayPalExpiryField placeholder="MM/AA" style={CARD_FIELD_STYLES} />
          </div>
        </div>
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#2B2D31]/75">
            CVV
          </label>
          <div className="rounded-xl border border-[#D9DADC] bg-white px-1 py-0.5 focus-within:border-[#2B2D31] focus-within:ring-2 focus-within:ring-[#FFC93C]">
            <PayPalCVVField placeholder="123" style={CARD_FIELD_STYLES} />
          </div>
        </div>
      </div>

      <Button
        type="button"
        className="w-full"
        size="lg"
        disabled={submitting}
        onClick={() => void handleCardSubmit()}
      >
        <CreditCard className="h-4 w-4" />
        {submitting ? 'Procesando tarjeta...' : submitLabel}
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
}: Required<
  Pick<
    PayPalCardCheckoutProps,
    'amount' | 'currency' | 'createOrder' | 'onApproveOrder' | 'submitLabel'
  >
> &
  Pick<PayPalCardCheckoutProps, 'onError'>) {
  const [{ isPending, isRejected, isResolved }] = usePayPalScriptReducer();
  const [submitting, setSubmitting] = useState(false);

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
          Cargando formulario seguro de tarjeta PayPal...
        </p>
      </div>
    );
  }

  if (isRejected) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          No se pudo cargar el SDK de PayPal para pagos con tarjeta. Verifica
          PAYPAL_CLIENT_ID y tu conexion.
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {cardFieldsEligible ? (
        <PayPalCardFieldsProvider
          createOrder={createOrder}
          onApprove={(data) => {
            void handleApprove(data.orderID);
          }}
          onError={() => {
            setSubmitting(false);
            onError?.(
              'PayPal Sandbox rechazo la operacion con tarjeta. Revisa los datos e intenta de nuevo.',
            );
          }}
        >
          <CardFieldsSubmitForm
            submitLabel={submitLabel}
            submitting={submitting}
            setSubmitting={setSubmitting}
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
            disabled={submitting}
            createOrder={createOrder}
            onApprove={async (data) => {
              await handleApprove(data.orderID);
            }}
            onCancel={() => {
              setSubmitting(false);
              onError?.('Cancelaste el formulario de tarjeta antes de confirmar.');
            }}
            onError={() => {
              setSubmitting(false);
              onError?.(
                'Ocurrio un error al procesar la tarjeta en PayPal Sandbox.',
              );
            }}
          />
        </div>
      )}

      <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#2B2D31]/60 text-center">
        <Lock className="h-3 w-3 shrink-0 text-[#2B2D31]" />
        Acepta tarjetas de debito y credito de prueba de PayPal Sandbox.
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
}: PayPalCardCheckoutProps) {
  const { clientId, isLoading } = usePayPalClientId();

  if (isLoading) {
    return (
      <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] py-6 text-center space-y-2">
        <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#2B2D31]/20 border-t-[#FFC93C]" />
        <p className="text-xs font-medium text-[#2B2D31]/75">
          Obteniendo configuracion de PayPal Sandbox...
        </p>
      </div>
    );
  }

  if (!clientId) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          Falta configurar <code>PAYPAL_CLIENT_ID</code> en el servidor o{' '}
          <code>VITE_PAYPAL_CLIENT_ID</code> en el frontend para habilitar el
          pago con tarjeta.
        </span>
      </div>
    );
  }

  const label =
    submitLabel || `Pagar $${amount.toFixed(2)} ${currency} con tarjeta`;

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
      <CardPaymentExperience
        amount={amount}
        currency={currency}
        createOrder={createOrder}
        onApproveOrder={onApproveOrder}
        onError={onError}
        submitLabel={label}
      />
    </PayPalScriptProvider>
  );
}
