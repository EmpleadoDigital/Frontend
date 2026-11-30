import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Laptop,
  LogOut,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { TwoFactorEnrollmentModal } from '@/modules/security/components/TwoFactorEnrollmentModal';
import {
  securityApi,
  type TwoFactorSetupResponse,
} from '@/modules/security/services/security.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/Card';

export function SecuritySettingsPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [setupData, setSetupData] = useState<TwoFactorSetupResponse | null>(null);
  const [setupLoading, setSetupLoading] = useState(false);

  const sessionsQuery = useQuery({
    queryKey: ['security', 'sessions'],
    queryFn: securityApi.getSessions,
  });

  const logsQuery = useQuery({
    queryKey: ['security', 'audit-logs'],
    queryFn: securityApi.getAuditLogs,
  });

  const revokeMutation = useMutation({
    mutationFn: securityApi.revokeSession,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['security', 'sessions'] });
    },
  });

  const revokeAllMutation = useMutation({
    mutationFn: securityApi.revokeAllSessions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['security', 'sessions'] });
    },
  });

  const handleStartEnroll = async () => {
    setSetupLoading(true);
    try {
      const data = await securityApi.setup2fa();
      setSetupData(data);
      setEnrollOpen(true);
    } finally {
      setSetupLoading(false);
    }
  };

  const needs2faAlert = user?.role === 'OWNER' && !user.twoFactorEnabled;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2B2D31]">
          Centro de Seguridad de Cuenta
        </h1>
        <p className="mt-1 text-sm text-[#2B2D31]/65">
          Protege tu cuenta con autenticacion TOTP, controla sesiones activas y
          audita eventos recientes.
        </p>
      </div>

      {needs2faAlert && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border-2 border-[#FFC93C] bg-[#FFC93C]/15 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFC93C] text-[#2B2D31]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#2B2D31]">
                Enrolamiento 2FA obligatorio pendiente
              </p>
              <p className="mt-0.5 text-xs text-[#2B2D31]/80">
                Como dueno del negocio debes activar la verificacion en 2 pasos
                para proteger tus datos y canales de WhatsApp.
              </p>
            </div>
          </div>
          <Button onClick={handleStartEnroll} disabled={setupLoading}>
            <ShieldCheck className="h-4 w-4" />
            {setupLoading ? 'Preparando QR...' : 'Activar 2FA ahora'}
          </Button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Autenticacion en 2 Pasos (TOTP)</CardTitle>
                <CardDescription>
                  Verificacion mediante Google Authenticator o Authy
                </CardDescription>
              </div>
              <Badge variant={user?.twoFactorEnabled ? 'success' : 'warning'}>
                {user?.twoFactorEnabled ? 'Activo' : 'Inactivo'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-[#2B2D31]/75">
              {user?.twoFactorEnabled
                ? 'Tu cuenta esta protegida con TOTP y codigos de respaldo de un solo uso.'
                : 'Activa 2FA para evitar accesos no autorizados incluso si alguien conoce tu contrasena.'}
            </p>
            {!user?.twoFactorEnabled && (
              <Button onClick={handleStartEnroll} disabled={setupLoading}>
                <ShieldCheck className="h-4 w-4" />
                {setupLoading ? 'Generando QR...' : 'Configurar 2FA con QR'}
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Sesiones Activas</CardTitle>
                <CardDescription>
                  Dispositivos con Refresh Token vigente
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => revokeAllMutation.mutate()}
                disabled={revokeAllMutation.isPending}
              >
                <LogOut className="h-3.5 w-3.5" />
                Cerrar todas
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {sessionsQuery.isLoading ? (
              <p className="text-sm text-[#2B2D31]/60">Cargando sesiones...</p>
            ) : (sessionsQuery.data?.length ?? 0) === 0 ? (
              <p className="text-sm text-[#2B2D31]/60">
                No hay sesiones activas registradas.
              </p>
            ) : (
              <div className="space-y-2.5">
                {sessionsQuery.data?.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Laptop className="h-4 w-4 shrink-0 text-[#2B2D31]/70" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#2B2D31]">
                          {session.userAgent || 'Navegador Web'}
                        </p>
                        <p className="text-[11px] text-[#2B2D31]/60">
                          IP: {session.ipAddress || 'N/D'} ·{' '}
                          {new Date(session.createdAt).toLocaleDateString('es-MX')}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Revocar sesion"
                      onClick={() => revokeMutation.mutate(session.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bitacora de Seguridad</CardTitle>
          <CardDescription>
            Eventos recientes registrados en SecurityAuditLog
          </CardDescription>
        </CardHeader>
        <CardContent>
          {logsQuery.isLoading ? (
            <p className="text-sm text-[#2B2D31]/60">Cargando bitacora...</p>
          ) : (logsQuery.data?.length ?? 0) === 0 ? (
            <p className="text-sm text-[#2B2D31]/60">
              Aun no hay eventos de auditoria registrados.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D9DADC] text-[#2B2D31]/60 uppercase">
                    <th className="py-2.5 pr-4 font-semibold">Evento</th>
                    <th className="py-2.5 pr-4 font-semibold">IP</th>
                    <th className="py-2.5 font-semibold">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9DADC]/60">
                  {logsQuery.data?.slice(0, 20).map((log) => (
                    <tr key={log.id} className="hover:bg-[#F6F7F9]">
                      <td className="py-2.5 pr-4 font-medium text-[#2B2D31]">
                        <Badge variant="outline">{log.eventType}</Badge>
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-[#2B2D31]/75">
                        {log.ipAddress || '—'}
                      </td>
                      <td className="py-2.5 text-[#2B2D31]/75">
                        {new Date(log.createdAt).toLocaleString('es-MX')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <TwoFactorEnrollmentModal
        open={enrollOpen}
        setupData={setupData}
        onClose={() => setEnrollOpen(false)}
        onSuccess={() => {
          if (user) {
            setUser({ ...user, twoFactorEnabled: true, mustEnroll2fa: false });
          }
          void queryClient.invalidateQueries({ queryKey: ['security'] });
        }}
      />
    </div>
  );
}
