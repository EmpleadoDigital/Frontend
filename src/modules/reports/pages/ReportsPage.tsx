import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  CalendarCheck2,
  CreditCard,
  Lock,
  Megaphone,
  Sparkles,
} from 'lucide-react';
import { reportsApi } from '@/modules/reports/services/reports.api';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';

type ViewTab = 'confirmations' | 'payments' | 'promotions' | 'summary';

const TABS: Array<{ id: ViewTab; label: string; icon: typeof BarChart3 }> = [
  { id: 'confirmations', label: 'Confirmaciones', icon: CalendarCheck2 },
  { id: 'payments', label: 'Pagos', icon: CreditCard },
  { id: 'promotions', label: 'Promocion', icon: Megaphone },
  { id: 'summary', label: 'Reporte', icon: BarChart3 },
];

export function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ViewTab>('confirmations');

  const kpisQuery = useQuery({
    queryKey: ['reports', 'kpis', 30],
    queryFn: () => reportsApi.getKpis(30),
  });

  const opQuery = useQuery({
    queryKey: ['reports', 'operational'],
    queryFn: () => reportsApi.getOperational(),
  });

  const kpis = kpisQuery.data;
  const op = opQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            Reportes Operativos y KPIs (30 Dias)
          </h1>
          <p className="mt-0.5 text-sm text-[#2B2D31]/65">
            Validacion de confirmaciones, cobranza, promociones y uso del
            Copiloto Gemini.
          </p>
        </div>
        <Badge variant="dark">
          <Sparkles className="h-3.5 w-3.5 text-[#FFC93C]" />
          Ultimos 30 dias
        </Badge>
      </div>

      {/* KPIs Ejecutivos */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-[#2B2D31] text-white border-[#2B2D31]">
          <CardContent className="pt-5">
            <p className="text-xs text-[#D9DADC]/75">Tasa de Confirmacion</p>
            <p className="mt-1 text-3xl font-extrabold text-[#FFC93C]">
              {kpis?.confirmationRate ?? 0}%
            </p>
            <p className="mt-1 text-[11px] text-[#D9DADC]/65">
              De {kpis?.totalAppointments ?? 0} citas totales
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs text-[#2B2D31]/65">Cobrado (30d)</p>
            <p className="mt-1 text-2xl font-extrabold text-[#2B2D31]">
              ${(kpis?.collectedAmountMxn ?? 0).toFixed(2)}
            </p>
            <p className="mt-1 text-[11px] text-[#2B2D31]/60">
              Pendiente: ${(kpis?.pendingBalanceMxn ?? 0).toFixed(2)} MXN
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs text-[#2B2D31]/65">Huecos Recuperados</p>
            <p className="mt-1 text-2xl font-extrabold text-[#2B2D31]">
              {kpis?.recoveredSlots ?? 0}
            </p>
            <p className="mt-1 text-[11px] text-[#2B2D31]/60">
              No-shows: {kpis?.noShowCount ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs text-[#2B2D31]/65">Ejecuciones IA Gemini</p>
            <p className="mt-1 text-2xl font-extrabold text-[#2B2D31]">
              {kpis?.aiExecutionsCount ?? 0}
            </p>
            <p className="mt-1 text-[11px] text-[#2B2D31]/60">
              Ventas: ${(kpis?.salesTotalMxn ?? 0).toFixed(2)} MXN
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tablero Operativo de 4 Vistas */}
      <Card>
        <CardHeader className="border-b border-[#D9DADC] bg-[#F6F7F9]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base">
              Tablero Operativo en 4 Vistas
            </CardTitle>
            <div className="flex flex-wrap gap-1.5">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                      active
                        ? 'bg-[#FFC93C] text-[#2B2D31]'
                        : 'bg-white border border-[#D9DADC] text-[#2B2D31]/75 hover:text-[#2B2D31]',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-5">
          {opQuery.isLoading || !op ? (
            <p className="py-8 text-center text-sm text-[#2B2D31]/60">
              Cargando reporte operativo...
            </p>
          ) : activeTab === 'confirmations' ? (
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-[#D9DADC] p-4">
                <p className="text-xs text-[#2B2D31]/65">Total Citas</p>
                <p className="mt-1 text-xl font-bold">
                  {op.confirmations.totalAppointments}
                </p>
              </div>
              <div className="rounded-xl border border-[#D9DADC] p-4">
                <p className="text-xs text-[#2B2D31]/65">Confirmadas</p>
                <p className="mt-1 text-xl font-bold text-emerald-700">
                  {op.confirmations.confirmedCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#D9DADC] p-4">
                <p className="text-xs text-[#2B2D31]/65">Recordatorio Enviado</p>
                <p className="mt-1 text-xl font-bold text-amber-700">
                  {op.confirmations.confirmationSentCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#D9DADC] p-4">
                <p className="text-xs text-[#2B2D31]/65">Canceladas</p>
                <p className="mt-1 text-xl font-bold text-red-600">
                  {op.confirmations.cancelledCount}
                </p>
              </div>
            </div>
          ) : activeTab === 'payments' ? (
            op.payments.restrictedByPlan ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-[#FFC93C] bg-[#FFC93C]/15 p-5">
                <div className="flex items-center gap-3 text-sm">
                  <Lock className="h-5 w-5 text-[#2B2D31]" />
                  <span>
                    La analitica completa de cobranza requiere{' '}
                    <strong>Plan Pro</strong>.
                  </span>
                </div>
                <Link to="/settings/billing">
                  <Button size="sm">Subir a Pro</Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#D9DADC] p-4">
                  <p className="text-xs text-[#2B2D31]/65">Pagos Capturados</p>
                  <p className="mt-1 text-xl font-bold">
                    {op.payments.paidRecordsCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[#D9DADC] p-4">
                  <p className="text-xs text-[#2B2D31]/65">Monto Cobrado</p>
                  <p className="mt-1 text-xl font-bold text-emerald-700">
                    ${op.payments.collectedAmountMxn.toFixed(2)} MXN
                  </p>
                </div>
                <div className="rounded-xl border border-[#D9DADC] p-4">
                  <p className="text-xs text-[#2B2D31]/65">Saldo Pendiente</p>
                  <p className="mt-1 text-xl font-bold text-amber-700">
                    ${op.payments.pendingBalanceMxn.toFixed(2)} MXN
                  </p>
                </div>
              </div>
            )
          ) : activeTab === 'promotions' ? (
            op.promotions.restrictedByPlan ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-[#FFC93C] bg-[#FFC93C]/15 p-5">
                <div className="flex items-center gap-3 text-sm">
                  <Lock className="h-5 w-5 text-[#2B2D31]" />
                  <span>
                    Las campanas y metricas de promociones requieren{' '}
                    <strong>Plan Pro</strong>.
                  </span>
                </div>
                <Link to="/settings/billing">
                  <Button size="sm">Subir a Pro</Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#D9DADC] p-4">
                  <p className="text-xs text-[#2B2D31]/65">Campanas Enviadas</p>
                  <p className="mt-1 text-xl font-bold">
                    {op.promotions.campaignsCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[#D9DADC] p-4">
                  <p className="text-xs text-[#2B2D31]/65">Destinatarios</p>
                  <p className="mt-1 text-xl font-bold">
                    {op.promotions.totalRecipients}
                  </p>
                </div>
                <div className="rounded-xl border border-[#D9DADC] p-4">
                  <p className="text-xs text-[#2B2D31]/65">
                    Citas Convertidas
                  </p>
                  <p className="mt-1 text-xl font-bold text-emerald-700">
                    {op.promotions.bookingsConverted}
                  </p>
                </div>
              </div>
            )
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#D9DADC] p-4">
                <p className="text-xs text-[#2B2D31]/65">Ventas POS</p>
                <p className="mt-1 text-xl font-bold">
                  {op.summary.salesCount} (${op.summary.salesTotalMxn.toFixed(2)})
                </p>
              </div>
              <div className="rounded-xl border border-[#D9DADC] p-4">
                <p className="text-xs text-[#2B2D31]/65">Huecos Recuperados</p>
                <p className="mt-1 text-xl font-bold">
                  {op.summary.recoveredSlots}
                </p>
              </div>
              <div className="rounded-xl border border-[#D9DADC] p-4">
                <p className="text-xs text-[#2B2D31]/65">Total Cobrado</p>
                <p className="mt-1 text-xl font-bold text-emerald-700">
                  ${op.summary.collectedAmountMxn.toFixed(2)} MXN
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
