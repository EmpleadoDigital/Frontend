import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarCheck, ExternalLink, RefreshCw, Trash2 } from 'lucide-react';
import { apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';
import { FeatureGate } from '@/modules/billing/components/FeatureGate';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';

interface GoogleCalendarConnection {
  id: string;
  googleEmail?: string | null;
  calendarId: string;
  resourceId?: string | null;
  resource?: { name: string } | null;
  lastSyncedAt?: string | null;
}

export function IntegrationsPage() {
  const queryClient = useQueryClient();

  const connectionsQuery = useQuery({
    queryKey: ['google-calendar', 'connections'],
    queryFn: async () => {
      const { data } = await apiClient.get(
        '/integrations/google-calendar/connections',
      );
      return unwrapArray<GoogleCalendarConnection>(data);
    },
  });

  const connectMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.get<{ authUrl: string }>(
        '/integrations/google-calendar/auth-url',
      );
      window.open(data.authUrl, '_blank', 'noopener,noreferrer');
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => apiClient.post('/integrations/google-calendar/sync', {}),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['google-calendar'] });
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient.delete(`/integrations/google-calendar/connections/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['google-calendar'] });
    },
  });

  return (
    <FeatureGate
      feature="google_calendar"
      requiredPlanLabel="Plan Basico o Pro"
      title="Sincronizacion Bidireccional Google Calendar"
      description="Conecta tu calendario de Google para bloquear huecos ocupados y reflejar citas automaticamente."
    >
      <div className="space-y-6 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#2B2D31]">
              Integracion Google Calendar
            </h1>
            <p className="mt-0.5 text-sm text-[#2B2D31]/65">
              Sincroniza eventos en ambos sentidos por negocio o colaborador.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
            >
              <RefreshCw className="h-4 w-4" />
              {syncMutation.isPending ? 'Sincronizando...' : 'Sincronizar ahora'}
            </Button>
            <Button
              onClick={() => connectMutation.mutate()}
              disabled={connectMutation.isPending}
            >
              <ExternalLink className="h-4 w-4" />
              Conectar Google Calendar
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarCheck className="h-4 w-4 text-[#FFC93C]" />
              Calendarios Conectados
            </CardTitle>
          </CardHeader>
          <CardContent>
            {connectionsQuery.isLoading ? (
              <p className="text-sm text-[#2B2D31]/60">Cargando conexiones...</p>
            ) : (connectionsQuery.data?.length ?? 0) === 0 ? (
              <p className="text-sm text-[#2B2D31]/60">
                Aun no tienes calendarios de Google conectados.
              </p>
            ) : (
              <div className="space-y-2.5">
                {connectionsQuery.data?.map((conn) => (
                  <div
                    key={conn.id}
                    className="flex items-center justify-between rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#2B2D31]">
                        {conn.googleEmail || conn.calendarId}
                      </p>
                      <p className="text-[#2B2D31]/65">
                        {conn.resource?.name
                          ? `Colaborador: ${conn.resource.name}`
                          : 'Calendario principal del negocio'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="success">Conectado</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(conn.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </FeatureGate>
  );
}
