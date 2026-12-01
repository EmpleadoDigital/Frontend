import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Bot,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Globe,
  MapPin,
  MessageCircle,
  Radio,
  RefreshCw,
  Server,
  XCircle,
} from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { API_BASE_URL, apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';
import { useNotificationsStore } from '@/core/realtime/notifications.store';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { plansApi } from '@/modules/billing/services/plans.api';
import { usePayPalClientId } from '@/modules/payments/hooks/usePayPalClientId';
import { tenantApi } from '@/modules/tenant/services/tenant.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';

type CheckState = 'ok' | 'warn' | 'error' | 'loading';

interface HealthPayload {
  status: 'ok';
  service: string;
  environment: string;
  database: 'connected' | 'disconnected' | 'not_configured';
  uptimeSeconds: number;
  timestamp: string;
  version: string;
}

interface GoogleCalendarConnectionItem {
  id: string;
  googleEmail?: string | null;
  calendarId: string;
}

interface WhatsAppChannelStatus {
  id?: string;
  phoneNumberId?: string;
  wabaId?: string;
  displayPhone?: string;
  webhookVerified?: boolean;
  isActive?: boolean;
}

interface TunnelProbeState {
  status: CheckState;
  message: string;
  latencyMs?: number;
}

const TUNNEL_STORAGE_KEY = 'ed_cloudflared_url';
const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000';
const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? '';

function getInitialTunnelUrl(): string {
  const saved = localStorage.getItem(TUNNEL_STORAGE_KEY);
  if (saved) return saved;
  if (API_BASE_URL.startsWith('https://')) {
    return API_BASE_URL.replace(/\/api\/?$/, '');
  }
  return '';
}

function getHttpStatusCode(err: unknown): number | undefined {
  if (
    err &&
    typeof err === 'object' &&
    'response' in err &&
    err.response &&
    typeof err.response === 'object' &&
    'status' in err.response
  ) {
    return Number((err.response as { status?: number }).status);
  }
  return undefined;
}

function StatusBadge({ status, label }: { status: CheckState; label: string }) {
  const variant =
    status === 'ok'
      ? 'success'
      : status === 'warn'
        ? 'warning'
        : status === 'error'
          ? 'danger'
          : 'outline';
  return <Badge variant={variant}>{label}</Badge>;
}

function StatusIcon({ status }: { status: CheckState }) {
  if (status === 'ok') {
    return <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />;
  }
  if (status === 'warn') {
    return <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />;
  }
  if (status === 'error') {
    return <XCircle className="h-5 w-5 shrink-0 text-red-600" />;
  }
  return <RefreshCw className="h-5 w-5 shrink-0 animate-spin text-[#2B2D31]/60" />;
}

export function SystemCheckPage() {
  const user = useAuthStore((s) => s.user);
  const socketConnected = useNotificationsStore((s) => s.socketConnected);
  const { isConfigured: paypalClientConfigured, isLoading: paypalConfigLoading } =
    usePayPalClientId();
  const hasTenant = Boolean(user?.tenantId);

  const [tunnelUrl, setTunnelUrl] = useState<string>(getInitialTunnelUrl);
  const [tunnelProbe, setTunnelProbe] = useState<TunnelProbeState | null>(null);
  const [probingTunnel, setProbingTunnel] = useState(false);

  const healthQuery = useQuery({
    queryKey: ['system-check', 'health'],
    queryFn: async () => {
      const start = performance.now();
      const { data } = await apiClient.get<HealthPayload>('/health');
      const latencyMs = Math.round(performance.now() - start);
      return { data, latencyMs };
    },
    retry: false,
  });

  const tenantQuery = useQuery({
    queryKey: ['system-check', 'tenant-profile'],
    queryFn: () => tenantApi.getProfile(),
    enabled: hasTenant,
    retry: false,
  });

  const calendarQuery = useQuery({
    queryKey: ['system-check', 'google-calendar'],
    queryFn: async () => {
      const { data } = await apiClient.get(
        '/integrations/google-calendar/connections',
      );
      return unwrapArray<GoogleCalendarConnectionItem>(data);
    },
    enabled: hasTenant,
    retry: false,
  });

  const whatsappQuery = useQuery({
    queryKey: ['system-check', 'whatsapp-channel'],
    queryFn: async () => {
      const { data } = await apiClient.get<WhatsAppChannelStatus>(
        '/whatsapp/channel',
      );
      return data;
    },
    enabled: hasTenant,
    retry: false,
  });

  const usageQuery = useQuery({
    queryKey: ['system-check', 'plans-usage'],
    queryFn: () => plansApi.getTenantUsage(),
    enabled: hasTenant,
    retry: false,
  });

  const plansQuery = useQuery({
    queryKey: ['system-check', 'plans'],
    queryFn: () => plansApi.getPlans(),
    retry: false,
  });

  const handleRerunAll = async () => {
    await Promise.all([
      healthQuery.refetch(),
      plansQuery.refetch(),
      ...(hasTenant
        ? [
          tenantQuery.refetch(),
          calendarQuery.refetch(),
          whatsappQuery.refetch(),
          usageQuery.refetch(),
        ]
        : []),
    ]);
  };

  const handleProbeTunnel = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = tunnelUrl.trim().replace(/\/+$/, '');
    if (!normalized) {
      localStorage.removeItem(TUNNEL_STORAGE_KEY);
      setTunnelProbe({
        status: 'warn',
        message: 'Ingresa una URL HTTPS activa de cloudflared para validar.',
      });
      return;
    }

    if (!normalized.startsWith('https://')) {
      setTunnelProbe({
        status: 'error',
        message: 'La URL publica de cloudflared debe iniciar con https://',
      });
      return;
    }

    localStorage.setItem(TUNNEL_STORAGE_KEY, normalized);
    setProbingTunnel(true);
    try {
      const start = performance.now();
      const response = await fetch(`${normalized}/api/health`);
      const latencyMs = Math.round(performance.now() - start);
      if (!response.ok) {
        setTunnelProbe({
          status: 'error',
          message: `El tunel respondio con HTTP ${response.status}. Verifica que el backend este escuchando en :3000.`,
          latencyMs,
        });
      } else {
        setTunnelProbe({
          status: 'ok',
          message: `Tunel HTTPS activo y conectado al backend (${latencyMs} ms).`,
          latencyMs,
        });
      }
    } catch {
      setTunnelProbe({
        status: 'error',
        message:
          'No se pudo alcanzar /api/health mediante el tunel (verifica cloudflared y CORS).',
      });
    } finally {
      setProbingTunnel(false);
    }
  };

  // 1. Backend API & PostgreSQL
  const apiStatus: CheckState = healthQuery.isLoading
    ? 'loading'
    : healthQuery.isError
      ? 'error'
      : healthQuery.data?.data.database === 'connected'
        ? 'ok'
        : 'warn';

  // 2. Socket.IO Realtime
  const socketStatus: CheckState = socketConnected ? 'ok' : 'warn';

  // 3. Google Maps JS
  const hasTenantCoords =
    tenantQuery.data?.lat != null &&
    tenantQuery.data?.lng != null &&
    Boolean(tenantQuery.data?.address);
  const mapsStatus: CheckState = !MAPS_KEY
    ? 'error'
    : !hasTenant
      ? 'ok'
      : tenantQuery.isLoading
        ? 'loading'
        : hasTenantCoords
          ? 'ok'
          : 'warn';

  // 4. Google Calendar OAuth
  const calendarHttpStatus = getHttpStatusCode(calendarQuery.error);
  const calendarStatus: CheckState = !hasTenant
    ? 'warn'
    : calendarQuery.isLoading
      ? 'loading'
      : calendarQuery.isError
        ? calendarHttpStatus === 403
          ? 'warn'
          : 'error'
        : (calendarQuery.data?.length ?? 0) > 0
          ? 'ok'
          : 'warn';

  // 5. Meta WhatsApp Webhook
  const whatsappHttpStatus = getHttpStatusCode(whatsappQuery.error);
  const whatsappData = whatsappQuery.data;
  const whatsappStatus: CheckState = !hasTenant
    ? 'warn'
    : whatsappQuery.isLoading
      ? 'loading'
      : whatsappQuery.isError
        ? whatsappHttpStatus === 403 || whatsappHttpStatus === 404
          ? 'warn'
          : 'error'
        : whatsappData?.isActive && whatsappData?.webhookVerified
          ? 'ok'
          : 'warn';

  // 6. Gemini AI
  const geminiStatus: CheckState = !hasTenant
    ? 'warn'
    : usageQuery.isLoading
      ? 'loading'
      : usageQuery.isError
        ? 'error'
        : usageQuery.data?.quotas.aiRequestsMonth.isExceeded
          ? 'warn'
          : 'ok';

  // 7. PayPal Sandbox
  const paypalStatus: CheckState =
    plansQuery.isLoading || paypalConfigLoading
      ? 'loading'
      : !paypalClientConfigured || plansQuery.isError
        ? 'error'
        : (plansQuery.data?.length ?? 0) >= 3
          ? 'ok'
          : 'warn';

  // 8. Cloudflared HTTPS Tunnel
  const cleanTunnelUrl = tunnelUrl.trim().replace(/\/+$/, '');
  const tunnelStatus: CheckState = probingTunnel
    ? 'loading'
    : tunnelProbe
      ? tunnelProbe.status
      : cleanTunnelUrl.startsWith('https://')
        ? 'warn'
        : 'warn';

  const statuses: CheckState[] = [
    apiStatus,
    socketStatus,
    mapsStatus,
    calendarStatus,
    whatsappStatus,
    geminiStatus,
    paypalStatus,
    tunnelStatus,
  ];
  const readyCount = statuses.filter((s) => s === 'ok').length;
  const isRefreshing =
    healthQuery.isFetching ||
    plansQuery.isFetching ||
    tenantQuery.isFetching ||
    calendarQuery.isFetching ||
    whatsappQuery.isFetching ||
    usageQuery.isFetching;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-2xl border border-[#D9DADC] bg-[#2B2D31] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand">QA & Integraciones</Badge>
            <span className="text-xs font-medium text-white/75">
              {readyCount} de 8 verificaciones en verde
            </span>
          </div>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Activity className="h-6 w-6 text-[#FFC93C]" />
            Checklist de Integraciones del Sistema
          </h1>
          <p className="mt-1 text-sm text-white/75">
            Diagnostico en vivo de API, WebSockets, Gemini, Meta WhatsApp, Google
            Calendar, Google Maps, PayPal Sandbox y tunel cloudflared.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => void handleRerunAll()}
          disabled={isRefreshing}
          className="shrink-0"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
          />
          Re-ejecutar diagnostico
        </Button>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {/* 1. Backend API & PostgreSQL */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex items-center gap-2.5">
              <Server className="h-5 w-5 text-[#2B2D31]" />
              <CardTitle>Backend API y PostgreSQL</CardTitle>
            </div>
            <StatusBadge
              status={apiStatus}
              label={
                apiStatus === 'ok'
                  ? 'Operativo'
                  : apiStatus === 'loading'
                    ? 'Probando...'
                    : 'Error'
              }
            />
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-[#2B2D31]/75">
            <div className="flex items-center gap-2 font-medium text-[#2B2D31]">
              <StatusIcon status={apiStatus} />
              <span>Endpoint: {API_BASE_URL}/health</span>
            </div>
            {healthQuery.data ? (
              <p>
                BD: <strong>{healthQuery.data.data.database}</strong> · Latencia:{' '}
                <strong>{healthQuery.data.latencyMs} ms</strong> · Version:{' '}
                {healthQuery.data.data.version} ({healthQuery.data.data.environment})
              </p>
            ) : healthQuery.isError ? (
              <p className="text-red-600">
                {extractApiErrorMessage(
                  healthQuery.error,
                  'No se pudo conectar al backend local.',
                )}
              </p>
            ) : (
              <p>Consultando estado de la base de datos...</p>
            )}
          </CardContent>
        </Card>

        {/* 2. Socket.IO Realtime */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex items-center gap-2.5">
              <Radio className="h-5 w-5 text-[#2B2D31]" />
              <CardTitle>Socket.IO Tiempo Real</CardTitle>
            </div>
            <StatusBadge
              status={socketStatus}
              label={socketConnected ? 'Conectado' : 'Desconectado'}
            />
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-[#2B2D31]/75">
            <div className="flex items-center gap-2 font-medium text-[#2B2D31]">
              <StatusIcon status={socketStatus} />
              <span className="truncate">WS URL: {WS_URL}</span>
            </div>
            <p>
              {socketConnected
                ? 'Canal autenticado activo para citas, mensajes WhatsApp, pagos y cuotas.'
                : 'Esperando handshake Socket.IO. Verifica VITE_WS_URL y que el backend este arriba.'}
            </p>
          </CardContent>
        </Card>

        {/* 3. Google Maps JS */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 text-[#2B2D31]" />
              <CardTitle>Google Maps JS</CardTitle>
            </div>
            <StatusBadge
              status={mapsStatus}
              label={
                mapsStatus === 'ok'
                  ? 'Configurado'
                  : mapsStatus === 'warn'
                    ? 'Falta ubicacion'
                    : 'Sin API Key'
              }
            />
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-[#2B2D31]/75">
            <div className="flex items-center gap-2 font-medium text-[#2B2D31]">
              <StatusIcon status={mapsStatus} />
              <span>
                VITE_GOOGLE_MAPS_API_KEY:{' '}
                {MAPS_KEY ? 'Cargada en entorno' : 'No definida'}
              </span>
            </div>
            <p>
              {!hasTenant
                ? 'Cuenta global sin tenant; la key JS esta lista para los perfiles de negocio.'
                : hasTenantCoords
                  ? `Coordenadas guardadas (${tenantQuery.data?.lat?.toFixed(4)}, ${tenantQuery.data?.lng?.toFixed(4)}).`
                  : 'Agrega direccion y pin en el mapa dentro del perfil del negocio.'}
            </p>
            {hasTenant && (
              <Link
                to="/settings/profile"
                className="inline-block font-semibold text-[#2B2D31] underline decoration-[#FFC93C] decoration-2 underline-offset-2"
              >
                Ir a Perfil del Negocio
              </Link>
            )}
          </CardContent>
        </Card>

        {/* 4. Google Calendar OAuth */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex items-center gap-2.5">
              <CalendarCheck className="h-5 w-5 text-[#2B2D31]" />
              <CardTitle>Google Calendar OAuth</CardTitle>
            </div>
            <StatusBadge
              status={calendarStatus}
              label={
                calendarStatus === 'ok'
                  ? `${calendarQuery.data?.length ?? 0} conectada(s)`
                  : calendarStatus === 'warn'
                    ? calendarHttpStatus === 403
                      ? 'Requiere Basico/Pro'
                      : 'Sin vincular'
                    : 'Error'
              }
            />
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-[#2B2D31]/75">
            <div className="flex items-center gap-2 font-medium text-[#2B2D31]">
              <StatusIcon status={calendarStatus} />
              <span>
                {!hasTenant
                  ? 'Requiere sesion OWNER de un tenant.'
                  : calendarHttpStatus === 403
                    ? 'Funcion bloqueada por plan actual.'
                    : `${calendarQuery.data?.length ?? 0} cuenta(s) sincronizadas`}
              </span>
            </div>
            <p>
              {calendarQuery.data && calendarQuery.data.length > 0
                ? calendarQuery.data
                  .map((c) => c.googleEmail ?? c.calendarId)
                  .join(', ')
                : 'Conecta una cuenta Google para habilitar sincronizacion bidireccional de citas.'}
            </p>
            {hasTenant && (
              <Link
                to="/integrations"
                className="inline-block font-semibold text-[#2B2D31] underline decoration-[#FFC93C] decoration-2 underline-offset-2"
              >
                Configurar Google Calendar
              </Link>
            )}
          </CardContent>
        </Card>

        {/* 5. Meta WhatsApp Webhook */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex items-center gap-2.5">
              <MessageCircle className="h-5 w-5 text-[#2B2D31]" />
              <CardTitle>Meta WhatsApp Cloud Webhook</CardTitle>
            </div>
            <StatusBadge
              status={whatsappStatus}
              label={
                whatsappStatus === 'ok'
                  ? 'Verificado'
                  : whatsappStatus === 'warn'
                    ? whatsappHttpStatus === 403
                      ? 'Requiere Pro'
                      : 'Pendiente'
                    : 'Error'
              }
            />
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-[#2B2D31]/75">
            <div className="flex items-center gap-2 font-medium text-[#2B2D31]">
              <StatusIcon status={whatsappStatus} />
              <span>
                {!hasTenant
                  ? 'Configuracion por negocio (OWNER).'
                  : whatsappData?.phoneNumberId
                    ? `Phone ID: ${whatsappData.phoneNumberId}`
                    : 'Canal WhatsApp aun no registrado.'}
              </span>
            </div>
            <p>
              {whatsappData
                ? `Numero: ${whatsappData.displayPhone ?? 'N/D'} · Webhook verificado: ${whatsappData.webhookVerified ? 'Si' : 'No'} · Activo: ${whatsappData.isActive ? 'Si' : 'No'}`
                : 'Requiere Plan Pro, credenciales de Meta Developers y URL publica HTTPS para webhooks.'}
            </p>
            {hasTenant && (
              <Link
                to="/settings/whatsapp"
                className="inline-block font-semibold text-[#2B2D31] underline decoration-[#FFC93C] decoration-2 underline-offset-2"
              >
                Abrir Ajustes WhatsApp
              </Link>
            )}
          </CardContent>
        </Card>

        {/* 6. Gemini AI */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex items-center gap-2.5">
              <Bot className="h-5 w-5 text-[#2B2D31]" />
              <CardTitle>Gemini AI y Cuota Mensual</CardTitle>
            </div>
            <StatusBadge
              status={geminiStatus}
              label={
                geminiStatus === 'ok'
                  ? 'Disponible'
                  : geminiStatus === 'warn'
                    ? !hasTenant
                      ? 'Modo Global'
                      : 'Cuota al limite'
                    : 'Error'
              }
            />
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-[#2B2D31]/75">
            <div className="flex items-center gap-2 font-medium text-[#2B2D31]">
              <StatusIcon status={geminiStatus} />
              <span>
                {!hasTenant
                  ? 'Consumo global de tokens disponible en /admin.'
                  : usageQuery.data
                    ? `Plan ${usageQuery.data.plan.name}: ${usageQuery.data.quotas.aiRequestsMonth.currentUsage} / ${usageQuery.data.quotas.aiRequestsMonth.limit ?? 'Ilimitado'} reqs`
                    : 'Consultando cuota de Gemini...'}
              </span>
            </div>
            <p>
              {hasTenant
                ? 'Las instrucciones al Copiloto consumen Gemini API real en el backend.'
                : 'Inicia sesion como OWNER para inspeccionar cuotas por negocio o revisa metricas en SuperAdmin.'}
            </p>
            <Link
              to={hasTenant ? '/copilot' : '/admin'}
              className="inline-block font-semibold text-[#2B2D31] underline decoration-[#FFC93C] decoration-2 underline-offset-2"
            >
              {hasTenant ? 'Probar Copiloto IA' : 'Ir a Portal SuperAdmin'}
            </Link>
          </CardContent>
        </Card>

        {/* 7. PayPal Sandbox */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex items-center gap-2.5">
              <CreditCard className="h-5 w-5 text-[#2B2D31]" />
              <CardTitle>PayPal Sandbox (Cobros y Planes)</CardTitle>
            </div>
            <StatusBadge
              status={paypalStatus}
              label={
                paypalStatus === 'ok'
                  ? 'Listo'
                  : paypalStatus === 'loading'
                    ? 'Verificando...'
                    : 'Incompleto'
              }
            />
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-[#2B2D31]/75">
            <div className="flex items-center gap-2 font-medium text-[#2B2D31]">
              <StatusIcon status={paypalStatus} />
              <span>
                PayPal Client ID (SDK tarjeta):{' '}
                {paypalClientConfigured
                  ? 'Configurado'
                  : 'Faltante en backend / .env'}
              </span>
            </div>
            <p>
              Catalogo de planes en backend:{' '}
              {plansQuery.data
                ? plansQuery.data.map((p) => p.code).join(', ')
                : 'Sin respuesta'}
              .
            </p>
            {user?.role === 'OWNER' && (
              <Link
                to="/settings/billing"
                className="inline-block font-semibold text-[#2B2D31] underline decoration-[#FFC93C] decoration-2 underline-offset-2"
              >
                Ir a Planes y Facturacion
              </Link>
            )}
          </CardContent>
        </Card>

        {/* 8. Tunel Publico HTTPS (cloudflared) */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex items-center gap-2.5">
              <Globe className="h-5 w-5 text-[#2B2D31]" />
              <CardTitle>Tunel Publico HTTPS (cloudflared)</CardTitle>
            </div>
            <StatusBadge
              status={tunnelStatus}
              label={
                tunnelStatus === 'ok'
                  ? 'Alcance OK'
                  : tunnelStatus === 'error'
                    ? 'Sin alcance'
                    : 'Por probar'
              }
            />
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[#2B2D31]/75">
            <form onSubmit={handleProbeTunnel} className="space-y-2">
              <Label htmlFor="cloudflared-url">URL base del tunel HTTPS</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="cloudflared-url"
                  value={tunnelUrl}
                  onChange={(e) => setTunnelUrl(e.target.value)}
                  placeholder="https://ejemplo.trycloudflare.com"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  disabled={probingTunnel}
                  className="shrink-0"
                >
                  {probingTunnel ? 'Probando...' : 'Probar tunel'}
                </Button>
              </div>
            </form>

            {tunnelProbe && (
              <div className="flex items-start gap-2 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-2.5 text-[#2B2D31]">
                <StatusIcon status={tunnelProbe.status} />
                <span>{tunnelProbe.message}</span>
              </div>
            )}

            <div className="space-y-1 rounded-xl border border-[#D9DADC]/80 bg-[#F6F7F9] p-3 font-mono text-[11px] text-[#2B2D31]">
              <div className="break-all">
                WhatsApp Webhook:{' '}
                <strong>
                  {cleanTunnelUrl || 'https://<tu-tunel>.trycloudflare.com'}
                  /api/webhooks/whatsapp
                </strong>
              </div>
              <div className="break-all">
                PayPal Webhook:{' '}
                <strong>
                  {cleanTunnelUrl || 'https://<tu-tunel>.trycloudflare.com'}
                  /api/webhooks/paypal
                </strong>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
