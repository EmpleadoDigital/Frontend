import { useState } from 'react';
import { ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { useSecurityAuditLogs } from '@/modules/admin/hooks/useAdmin';
import type {
  SecurityAuditLogsFilters,
  SecurityEventType,
} from '@/modules/admin/types/admin.types';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

const EVENT_TYPES: SecurityEventType[] = [
  'LOGIN_SUCCESS',
  'LOGIN_FAILED',
  'LOCKOUT',
  'TWO_FACTOR_ENABLED',
  'TWO_FACTOR_DISABLED',
  'TWO_FACTOR_FAILED',
  'TOKEN_ROTATED',
  'TOKEN_REUSE_DETECTED',
  'SECRET_UPDATED',
];

function getEventBadgeVariant(eventType: SecurityEventType) {
  if (
    eventType === 'LOCKOUT' ||
    eventType === 'TOKEN_REUSE_DETECTED' ||
    eventType === 'TWO_FACTOR_FAILED'
  ) {
    return 'danger' as const;
  }
  if (eventType === 'LOGIN_FAILED' || eventType === 'TWO_FACTOR_DISABLED') {
    return 'warning' as const;
  }
  if (eventType === 'LOGIN_SUCCESS' || eventType === 'TWO_FACTOR_ENABLED') {
    return 'success' as const;
  }
  if (eventType === 'SECRET_UPDATED') {
    return 'brand' as const;
  }
  return 'default' as const;
}

export function SecurityAuditLogsTable() {
  const [filters, setFilters] = useState<SecurityAuditLogsFilters>({
    page: 1,
    limit: 15,
    eventType: '',
    tenantId: '',
    from: '',
    to: '',
  });

  const { data, isLoading, isError, error } = useSecurityAuditLogs(filters);
  const logs = data?.data ?? [];
  const meta = data?.meta;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 border-b border-[#D9DADC]/60 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#2B2D31]" />
            <CardTitle>Auditoria de Seguridad (SecurityAuditLog)</CardTitle>
          </div>
          {meta && (
            <Badge variant="outline">
              {meta.total} evento{meta.total === 1 ? '' : 's'}
            </Badge>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={filters.eventType ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                eventType: e.target.value as SecurityEventType | '',
                page: 1,
              }))
            }
            className="h-10 rounded-xl border border-[#D9DADC] bg-white px-3 text-sm text-[#2B2D31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC93C]"
          >
            <option value="">Todos los eventos</option>
            {EVENT_TYPES.map((ev) => (
              <option key={ev} value={ev}>
                {ev}
              </option>
            ))}
          </select>

          <Input
            value={filters.tenantId ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, tenantId: e.target.value, page: 1 }))
            }
            placeholder="Filtrar por Tenant ID..."
          />

          <Input
            type="date"
            value={filters.from ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, from: e.target.value, page: 1 }))
            }
            aria-label="Fecha desde"
          />

          <Input
            type="date"
            value={filters.to ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, to: e.target.value, page: 1 }))
            }
            aria-label="Fecha hasta"
          />
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="p-6 text-center text-sm text-[#2B2D31]/65">
            Cargando eventos de seguridad...
          </div>
        ) : isError ? (
          <div className="p-6 text-center text-sm text-red-600">
            {extractApiErrorMessage(error, 'Error al cargar los logs de seguridad.')}
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#2B2D31]/65">
            Sin eventos registrados para los filtros seleccionados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#D9DADC] bg-[#F6F7F9] text-xs font-semibold uppercase tracking-wide text-[#2B2D31]/70">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Evento</th>
                  <th className="px-4 py-3">Usuario</th>
                  <th className="px-4 py-3">Tenant</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9DADC]/60">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F6F7F9]/70">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-[#2B2D31]/75">
                      {new Date(log.createdAt).toLocaleString('es-MX')}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getEventBadgeVariant(log.eventType)}>
                        {log.eventType}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {log.user ? (
                        <div>
                          <span className="font-medium text-[#2B2D31]">
                            {log.user.email}
                          </span>
                          <span className="ml-1.5 text-[#2B2D31]/55">
                            ({log.user.role})
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#2B2D31]/45">Anonimo / Sistema</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#2B2D31]/80">
                      {log.tenant ? log.tenant.name : log.tenantId ?? 'Global'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#2B2D31]/70">
                      {log.ipAddress ?? '—'}
                    </td>
                    <td className="max-w-[260px] truncate px-4 py-3 font-mono text-xs text-[#2B2D31]/65">
                      {log.metadataJson ? JSON.stringify(log.metadataJson) : '—'}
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
  );
}
