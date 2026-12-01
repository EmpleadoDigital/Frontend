import { useQuery } from '@tanstack/react-query';
import { paymentsApi } from '@/modules/payments/services/payments.api';

const ENV_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID?.trim() || '';

export function usePayPalClientId() {
  const configQuery = useQuery({
    queryKey: ['paypal-client-config'],
    queryFn: () => paymentsApi.getPayPalClientConfig(),
    enabled: !ENV_CLIENT_ID,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });

  const clientId = ENV_CLIENT_ID || configQuery.data?.clientId?.trim() || '';

  return {
    clientId,
    isLoading: !ENV_CLIENT_ID && configQuery.isLoading,
    isConfigured: Boolean(clientId),
  };
}
