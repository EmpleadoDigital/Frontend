import { createContext, useContext } from 'react';

export interface PayPalSdkRootContextValue {
  hasRootProvider: boolean;
  currency: string;
}

export const PayPalSdkRootContext = createContext<PayPalSdkRootContextValue>({
  hasRootProvider: false,
  currency: 'MXN',
});

export function usePayPalSdkRoot() {
  return useContext(PayPalSdkRootContext);
}
