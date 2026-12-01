import { useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { useAdminTenants, useUpdateAdminTenant } from '@/modules/admin/hooks/useAdmin';
import type {
  AdminPlanCode,
  AdminSubscriptionStatus,
  AdminTenantItem,
  AdminTenantsFilters,
} from '@/modules/admin/types/admin.types';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

const PLAN_OPTIONS: AdminPlanCode[] = ['FREE', 'BASIC', 'PRO'];
const STATUS_OPTIONS: AdminSubscriptionStatus[] = [
  'ACTIVE',
  'PAST_DUE',
  'CANCELLED',
];

function getPlanVariant(planCode: AdminPlanCode | null) {
  if (planCode === 'PRO') return 'brand' as const;
  if (planCode === 'BASIC') return 'dark' as const;
  return 'default' as const;
}

function getSubVariant(status: AdminSubscriptionStatus | null) {
  if (status === 'ACTIVE') return 'success' as const;
  if (status === 'PAST_DUE') return 'warning' as const;
  if (status === 'CANCELLED') return 'danger' as const;
  return 'outline' as const;
}

export function TenantsManagementTable() {
  const [filters, setFilters] = useState<AdminTenantsFilters>({
    page: 1,
    limit: 10,
    search: '',
    planCode: '',
    businessType: '',
    isActive: '',
  });
  const [editingTenant, setEditingTenant] = useState<AdminTenantItem | null>(null);
  const [planCode, setPlanCode] = useState<AdminPlanCode>('FREE');
  const [subscriptionStatus, setSubscriptionStatus] =
    useState<AdminSubscriptionStatus>('ACTIVE');
  const [isActive, setIsActive] = useState(true);
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useAdminTenants(filters);
  const updateMutation = useUpdateAdminTenant();

  const openEditModal = (tenant: AdminTenantItem) => {
    setEditingTenant(tenant);
    setPlanCode(tenant.planCode ?? 'FREE');
    setSubscriptionStatus(tenant.subscriptionStatus ?? 'ACTIVE');
    setIsActive(tenant.isActive);
    setReason('');
    setFeedback(null);
  };

  const handleSaveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTenant) return;

    setFeedback(null);
    try {
      await updateMutation.mutateAsync({
        id: editingTenant.id,
        payload: {
          planCode,
          subscriptionStatus,
          isActive,
          reason: reason.trim() || undefined,
        },
      });
      setEditingTenant(null);
    } catch (err) {
      setFeedback(
        extractApiErrorMessage(err, 'No se pudo actualizar la configuracion del negocio.'),
      );
    }
  };

  const meta = data?.meta;
  const tenants = data?.data ?? [];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-col gap-4 border-b border-[#D9DADC]/60 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#2B2D31]" />
              <CardTitle>Negocios registrados (Tenants)</CardTitle>
            </div>
            {meta && (
              <Badge variant="outline">
                {meta.total} negocio{meta.total === 1 ? '' : 's'}
              </Badge>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2B2D31]/45" />
              <Input
                value={filters.search ?? ''}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
                }
                placeholder="Buscar nombre o slug..."
                className="pl-9"
              />
            </div>

            <select
              value={filters.planCode ?? ''}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  planCode: e.target.value as AdminPlanCode | '',
                  page: 1,
                }))
              }
              className="h-10 rounded-xl border border-[#D9DADC] bg-white px-3 text-sm text-[#2B2D31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC93C]"
            >
              <option value="">Todos los planes</option>
              {PLAN_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  Plan {p}
                </option>
              ))}
            </select>

            <Input
              value={filters.businessType ?? ''}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  businessType: e.target.value,
                  page: 1,
                }))
              }
              placeholder="Filtrar giro (ej. barberia)"
            />

            <select
              value={filters.isActive ?? ''}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  isActive: e.target.value as 'true' | 'false' | '',
                  page: 1,
                }))
              }
              className="h-10 rounded-xl border border-[#D9DADC] bg-white px-3 text-sm text-[#2B2D31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC93C]"
            >
              <option value="">Todos los estados</option>
              <option value="true">Activos</option>
              <option value="false">Suspendidos / Inactivos</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 text-center text-sm text-[#2B2D31]/65">
              Cargando listado de negocios...
            </div>
          ) : isError ? (
            <div className="p-6 text-center text-sm text-red-600">
              {extractApiErrorMessage(error, 'Error al cargar negocios.')}
            </div>
          ) : tenants.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#2B2D31]/65">
              No se encontraron negocios con los filtros actuales.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[#D9DADC] bg-[#F6F7F9] text-xs font-semibold uppercase tracking-wide text-[#2B2D31]/70">
                  <tr>
                    <th className="px-4 py-3">Negocio</th>
                    <th className="px-4 py-3">Giro</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Suscripcion</th>
                    <th className="px-4 py-3">Uso IA / Datos</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9DADC]/60">
                  {tenants.map((tenant) => (
                    <tr key={tenant.id} className="hover:bg-[#F6F7F9]/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#2B2D31]">{tenant.name}</p>
                        <p className="text-xs text-[#2B2D31]/55">/{tenant.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-[#2B2D31]/80">
                        {tenant.businessType}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getPlanVariant(tenant.planCode)}>
                          {tenant.planCode ?? 'SIN PLAN'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getSubVariant(tenant.subscriptionStatus)}>
                          {tenant.subscriptionStatus ?? 'N/A'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#2B2D31]/75">
                        <div>IA: {tenant.aiRequestsUsed} reqs</div>
                        <div className="text-[#2B2D31]/55">
                          {tenant.counts.users} usr · {tenant.counts.customers} cli ·{' '}
                          {tenant.counts.appointments} citas
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={tenant.isActive ? 'success' : 'danger'}>
                          {tenant.isActive ? 'Activo' : 'Suspendido'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditModal(tenant)}
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          Ajustar plan
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D9DADC]/60 px-4 py-3 text-xs text-[#2B2D31]/70">
              <span>
                Pagina {meta.page} de {meta.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={meta.page <= 1}
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, page: (prev.page ?? 1) - 1 }))
                  }
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Anterior
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, page: (prev.page ?? 1) + 1 }))
                  }
                >
                  Siguiente
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={Boolean(editingTenant)}
        onClose={() => setEditingTenant(null)}
        title={`Override de suscripcion: ${editingTenant?.name ?? ''}`}
        description="Cambia el plan, estado de suscripcion o disponibilidad operativa del tenant."
      >
        <form onSubmit={handleSaveOverride} className="space-y-4">
          {feedback && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {feedback}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="override-plan">Plan asignado</Label>
            <select
              id="override-plan"
              value={planCode}
              onChange={(e) => setPlanCode(e.target.value as AdminPlanCode)}
              className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm text-[#2B2D31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC93C]"
            >
              {PLAN_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="override-sub-status">Estado de suscripcion</Label>
            <select
              id="override-sub-status"
              value={subscriptionStatus}
              onChange={(e) =>
                setSubscriptionStatus(e.target.value as AdminSubscriptionStatus)
              }
              className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm text-[#2B2D31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC93C]"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-3.5 py-2.5">
            <div>
              <p className="text-sm font-semibold text-[#2B2D31]">Negocio activo</p>
              <p className="text-xs text-[#2B2D31]/65">
                Desactiva para suspender el acceso operativo del tenant.
              </p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#2B2D31]"
            />
          </label>

          <div className="space-y-1.5">
            <Label htmlFor="override-reason">Motivo del override (opcional)</Label>
            <Input
              id="override-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ej. Activacion de prueba QA o soporte"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingTenant(null)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Guardando...' : 'Aplicar cambios'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
