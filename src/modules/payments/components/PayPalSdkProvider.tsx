import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import { PayPalSdkRootContext } from '@/modules/payments/components/paypal-sdk-context';
import { usePayPalClientId } from '@/modules/payments/hooks/usePayPalClientId';

const DEFAULT_CURRENCY = 'MXN';

export function PayPalSdkProvider({ children }: { children: React.ReactNode }) {
  const { clientId } = usePayPalClientId();

  if (!clientId) {
    return <>{children}</>;
  }

  return (
    <PayPalSdkRootContext.Provider
      value={{ hasRootProvider: true, currency: DEFAULT_CURRENCY }}
    >
      <PayPalScriptProvider
        options={{
          clientId,
          currency: DEFAULT_CURRENCY,
          intent: 'capture',
          components: 'buttons,card-fields',
          enableFunding: 'card',
          disableFunding: 'paylater,venmo,credit',
          locale: 'es_MX',
        }}
      >
        {children}
      </PayPalScriptProvider>
    </PayPalSdkRootContext.Provider>
  );
}
