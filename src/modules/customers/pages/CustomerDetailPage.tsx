import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CreditCard, Phone, User } from 'lucide-react';
import { apiClient } from '@/core/http/api-client';
import type { CustomerItem } from '@/modules/customers/services/customers.api';
import { Badge } from '@/shared/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';

interface CustomerTimelineResponse {
  customer: CustomerItem;
  appointments?: Array<{
    id: string;
    startAt: string;
    status: string;
    priceTotal: number;
    service?: { name: string };
  }>;
  sales?: Array<{
    id: string;
    total: number;
    paymentMethod: string;
    createdAt: string;
  }>;
}

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();

  const timelineQuery = useQuery({
    queryKey: ['customers', 'timeline', id],
    queryFn: async () => {
      const { data } = await apiClient.get<CustomerTimelineResponse>(
        `/customers/${id}/timeline`,
      );
      return data;
    },
    enabled: Boolean(id),
  });

  const customer = timelineQuery.data?.customer;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/customers"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D9DADC] bg-white hover:bg-[#F6F7F9]"
        >
          <ArrowLeft className="h-4 w-4 text-[#2B2D31]" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            {customer?.fullName || 'Ficha del Cliente'}
          </h1>
          <p className="text-xs font-mono text-[#2B2D31]/65 flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5" />
            {customer?.phone || 'Cargando...'}
          </p>
        </div>
      </div>

      {timelineQuery.isLoading ? (
        <p className="text-sm text-[#2B2D31]/60">Cargando timeline...</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-[#FFC93C]" />
                Resumen y Notas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div>
                <p className="font-semibold text-[#2B2D31]/60 uppercase">
                  Correo
                </p>
                <p className="mt-0.5 text-[#2B2D31]">
                  {customer?.email || 'No registrado'}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#2B2D31]/60 uppercase">
                  Etiquetas
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {(customer?.tags ?? []).map((t) => (
                    <Badge key={t} variant="brand">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-[#2B2D31]/60 uppercase">
                  Notas
                </p>
                <p className="mt-0.5 text-[#2B2D31]/80">
                  {customer?.notes || 'Sin notas registradas.'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-[#FFC93C]" />
                Historial de Citas y Ventas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(timelineQuery.data?.appointments ?? []).map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center justify-between rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#2B2D31]">
                      {apt.service?.name || 'Cita'}
                    </p>
                    <p className="text-[#2B2D31]/65">
                      {new Date(apt.startAt).toLocaleString('es-MX')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold">
                      ${Number(apt.priceTotal).toFixed(2)}
                    </span>
                    <Badge variant="outline">{apt.status}</Badge>
                  </div>
                </div>
              ))}

              {(timelineQuery.data?.sales ?? []).map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between rounded-xl border border-[#D9DADC] bg-white px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-[#FFC93C]" />
                    <div>
                      <p className="font-bold text-[#2B2D31]">Venta POS</p>
                      <p className="text-[#2B2D31]/65">
                        {new Date(sale.createdAt).toLocaleString('es-MX')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold">
                      ${Number(sale.total).toFixed(2)}
                    </span>
                    <Badge variant="brand">{sale.paymentMethod}</Badge>
                  </div>
                </div>
              ))}

              {(timelineQuery.data?.appointments?.length ?? 0) === 0 &&
                (timelineQuery.data?.sales?.length ?? 0) === 0 && (
                  <p className="text-xs text-[#2B2D31]/60">
                    Sin actividad registrada aun.
                  </p>
                )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
