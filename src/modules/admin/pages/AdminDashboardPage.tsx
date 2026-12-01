import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Bot,
  Building2,
  CircleDollarSign,
  Lock,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { SecurityAuditLogsTable } from '@/modules/admin/components/SecurityAuditLogsTable';
import { TenantsManagementTable } from '@/modules/admin/components/TenantsManagementTable';
import { useAdminMetrics } from '@/modules/admin/hooks/useAdmin';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';

type AdminTab = 'tenants' | 'security';

function isTwoFactorRequiredError(err: unknown): boolean {
  if (
    err &&
    typeof err === 'object' &&
    'response' in err &&
    err.response &&
    typeof err.response === 'object'
  ) {
    const res = err.response as {
      status?: number;
      data?: { code?: string };
    };
    return res.status === 403 && res.data?.code === 'ADMIN_2FA_REQUIRED';
  }
  return false;
}

export function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('tenants');
  const {
    data: metrics,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminMetrics();

  if (isError && isTwoFactorRequiredError(error)) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <Card className="border-[#FFC93C]">
          <CardContent className="flex flex-col items-start gap-4 p-6 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2B2D31] text-[#FFC93C]">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#2B2D31]">
                Autenticacion 2FA requerida para SuperAdmin
              </h1>
              <p className="mt-1.5 text-sm text-[#2B2D31]/70">
                Por seguridad, el portal SaaS `/admin` requiere que tu cuenta{' '}
                <span className="font-semibold text-[#2B2D31]">SUPER_ADMIN</span>{' '}
                tenga habilitado y verificado el segundo factor TOTP (2FA).
              </p>
            </div>
            <Link to="/settings/security">
              <Button variant="primary">
                <ShieldCheck className="h-4 w-4" />
                Ir a configurar Seguridad 2FA
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 rounded-2xl border border-[#D9DADC] bg-[#2B2D31] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="brand">SUPER_ADMIN</Badge>
            <span className="text-xs font-medium text-white/70">
              Monitor Global SaaS
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">
            Portal Superadministrador
          </h1>
          <p className="mt-1 text-sm text-white/75">
            MRR, negocios activos, consumo real de Gemini/Meta, override de planes y
            auditoria de seguridad.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="shrink-0"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
          />
          Actualizar metricas
        </Button>
      </header>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <Card key={idx}>
              <CardContent className="h-28 animate-pulse p-5" />
            </Card>
          ))}
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="p-6 text-sm text-red-600">
            {extractApiErrorMessage(error, 'No se pudieron cargar las metricas globales.')}
          </CardContent>
        </Card>
      ) : metrics ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#2B2D31]/65">
                  <span>MRR Estimado</span>
                  <CircleDollarSign className="h-4 w-4 text-[#2B2D31]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#2B2D31]">
                  ${metrics.subscriptions.mrrMxn.toLocaleString('es-MX')} MXN
                </p>
                <p className="mt-1 text-xs text-[#2B2D31]/65">
                  {metrics.subscriptions.active} activas · Churn{' '}
                  {metrics.subscriptions.churnRatePercent}%
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#2B2D31]/65">
                  <span>Negocios (Tenants)</span>
                  <Building2 className="h-4 w-4 text-[#2B2D31]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#2B2D31]">
                  {metrics.tenants.active}{' '}
                  <span className="text-sm font-medium text-[#2B2D31]/55">
                    / {metrics.tenants.total}
                  </span>
                </p>
                <p className="mt-1 text-xs text-[#2B2D31]/65">
                  {metrics.tenants.inactive} inactivos / suspendidos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#2B2D31]/65">
                  <span>Consumo Gemini AI</span>
                  <Bot className="h-4 w-4 text-[#2B2D31]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#2B2D31]">
                  {metrics.aiUsage.totalTokens.toLocaleString('es-MX')}
                </p>
                <p className="mt-1 text-xs text-[#2B2D31]/65">
                  {metrics.aiUsage.executionsCount.toLocaleString('es-MX')} ejecuciones (
                  {metrics.aiUsage.inputTokens.toLocaleString('es-MX')} in /{' '}
                  {metrics.aiUsage.outputTokens.toLocaleString('es-MX')} out)
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#2B2D31]/65">
                  <span>Mensajes Meta WhatsApp</span>
                  <MessageSquare className="h-4 w-4 text-[#2B2D31]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#2B2D31]">
                  {metrics.whatsappUsage.totalMessages.toLocaleString('es-MX')}
                </p>
                <p className="mt-1 text-xs text-[#2B2D31]/65">
                  {metrics.whatsappUsage.inboundMessages} ent ·{' '}
                  {metrics.whatsappUsage.outboundMessages} sal ·{' '}
                  {metrics.whatsappUsage.failedMessages} err
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Activity className="h-4 w-4" />
                  Distribucion por Plan
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {metrics.byPlan.map((item) => (
                  <div
                    key={item.planCode}
                    className="flex items-center gap-2 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-3.5 py-2"
                  >
                    <Badge
                      variant={
                        item.planCode === 'PRO'
                          ? 'brand'
                          : item.planCode === 'BASIC'
                            ? 'dark'
                            : 'default'
                      }
                    >
                      {item.planCode}
                    </Badge>
                    <span className="text-sm font-bold text-[#2B2D31]">
                      {item.count}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Building2 className="h-4 w-4" />
                  Distribucion por Giro de Negocio
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {metrics.byBusinessType.length === 0 ? (
                  <span className="text-xs text-[#2B2D31]/60">
                    Sin giros registrados aun.
                  </span>
                ) : (
                  metrics.byBusinessType.map((item) => (
                    <div
                      key={item.businessType}
                      className="flex items-center gap-2 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-3 py-1.5 text-xs"
                    >
                      <span className="font-medium text-[#2B2D31]">
                        {item.businessType}
                      </span>
                      <Badge variant="outline">{item.count}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </section>
        </>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 border-b border-[#D9DADC] pb-3">
        <Button
          size="sm"
          variant={activeTab === 'tenants' ? 'secondary' : 'outline'}
          onClick={() => setActiveTab('tenants')}
        >
          Gestion de Negocios (Tenants)
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'security' ? 'secondary' : 'outline'}
          onClick={() => setActiveTab('security')}
        >
          Logs de Seguridad (SecurityAuditLog)
        </Button>
      </div>

      {activeTab === 'tenants' ? (
        <TenantsManagementTable />
      ) : (
        <SecurityAuditLogsTable />
      )}
    </div>
  );
}
