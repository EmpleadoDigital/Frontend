import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Calendar, Check, Clock, Plus, UserPlus, X } from 'lucide-react';
import { apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import {
  appointmentsApi,
  type AppointmentStatus,
} from '@/modules/appointments/services/appointments.api';
import { customersApi } from '@/modules/customers/services/customers.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

const STATUS_META: Record<
  AppointmentStatus,
  { label: string; variant: 'default' | 'brand' | 'success' | 'warning' | 'danger' }
> = {
  SCHEDULED: { label: 'Agendada', variant: 'default' },
  CONFIRMATION_SENT: { label: 'Confirmacion enviada', variant: 'warning' },
  CONFIRMED: { label: 'Confirmada', variant: 'success' },
  COMPLETED: { label: 'Completada', variant: 'brand' },
  CANCELLED: { label: 'Cancelada', variant: 'danger' },
  NO_SHOW: { label: 'No asistio', variant: 'danger' },
};

export function AppointmentsPage() {
  const queryClient = useQueryClient();
  const [dateFilter, setDateFilter] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [resourceFilter, setResourceFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [inlineNewCustomer, setInlineNewCustomer] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [resourceId, setResourceId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const appointmentsQuery = useQuery({
    queryKey: ['appointments', dateFilter, resourceFilter],
    queryFn: () => {
      const [y, m, d] = dateFilter.split('-').map(Number);
      const dayStart = new Date(y, m - 1, d, 0, 0, 0, 0).toISOString();
      const dayEnd = new Date(y, m - 1, d, 23, 59, 59, 999).toISOString();
      return appointmentsApi.list({
        from: dayStart,
        to: dayEnd,
        resourceId: resourceFilter || undefined,
      });
    },
  });

  const resourcesQuery = useQuery({
    queryKey: ['resources'],
    queryFn: appointmentsApi.listResources,
  });

  const servicesQuery = useQuery({
    queryKey: ['services'],
    queryFn: appointmentsApi.listServices,
  });

  const customersQuery = useQuery({
    queryKey: ['customers'],
    queryFn: () => customersApi.list(),
  });

  const firstServiceId = servicesQuery.data?.[0]?.id;
  const freeSlotsQuery = useQuery({
    queryKey: ['appointments', 'free-slots', dateFilter, firstServiceId, resourceFilter],
    queryFn: async () => {
      const { data } = await apiClient.get<{
        slots?: Array<{
          startTimeLocal?: string;
          startTime?: string;
          resourceId: string;
          resourceName: string;
        }>;
      }>(
        '/appointments/free-slots',
        {
          params: {
            date: dateFilter,
            serviceId: firstServiceId,
            resourceId: resourceFilter || undefined,
          },
        },
      );
      return Array.isArray(data)
        ? data
        : unwrapArray<{
            startTimeLocal?: string;
            startTime?: string;
            resourceId: string;
            resourceName: string;
          }>(data.slots ?? data);
    },
    enabled: Boolean(firstServiceId),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentsApi.updateStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      let targetCustomerId = customerId;
      if (inlineNewCustomer) {
        const created = await customersApi.create({
          fullName: newCustomerName.trim(),
          phone: newCustomerPhone.trim(),
        });
        targetCustomerId = created.id;
      }
      const chosenResource =
        resourceId || resourcesQuery.data?.[0]?.id || '';
      const chosenService = serviceId || servicesQuery.data?.[0]?.id || '';

      return appointmentsApi.create({
        customerId: targetCustomerId,
        resourceId: chosenResource,
        serviceId: chosenService,
        startAt: new Date(`${dateFilter}T${startTime}:00`).toISOString(),
        notes: notes.trim() || undefined,
      });
    },
    onSuccess: () => {
      setModalOpen(false);
      setError(null);
      setNotes('');
      setNewCustomerName('');
      setNewCustomerPhone('');
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
      void queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo agendar la cita.'));
    },
  });

  const appointments = appointmentsQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">Agenda de Citas</h1>
          <p className="mt-0.5 text-sm text-[#2B2D31]/65">
            Visualiza citas del dia, filtra por colaborador y agenda en segundos.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Agendar cita
        </Button>
      </div>

      <Card>
        <CardContent className="pt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-44">
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
            <select
              value={resourceFilter}
              onChange={(e) => setResourceFilter(e.target.value)}
              className="h-10 rounded-xl border border-[#D9DADC] bg-white px-3 text-sm text-[#2B2D31]"
            >
              <option value="">Todos los colaboradores</option>
              {(resourcesQuery.data ?? []).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {appointmentsQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-[#2B2D31]/60">
              Cargando agenda...
            </p>
          ) : appointments.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Calendar className="mx-auto h-8 w-8 text-[#2B2D31]/35" />
              <p className="text-sm font-semibold text-[#2B2D31]">
                No hay citas para esta fecha
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {appointments.map((apt) => {
                const meta = STATUS_META[apt.status];
                return (
                  <div
                    key={apt.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#2B2D31]">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(apt.startAt).toLocaleTimeString('es-MX', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span className="text-sm font-bold text-[#2B2D31]">
                          {apt.customer?.fullName || 'Cliente'}
                        </span>
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                      </div>
                      <p className="text-xs text-[#2B2D31]/70">
                        {apt.service?.name || 'Servicio'} ·{' '}
                        {apt.resource?.name || 'Recurso'} · $
                        {Number(apt.priceTotal).toFixed(2)} MXN
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {apt.status !== 'CONFIRMED' &&
                        apt.status !== 'COMPLETED' &&
                        apt.status !== 'CANCELLED' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              statusMutation.mutate({
                                id: apt.id,
                                status: 'CONFIRMED',
                              })
                            }
                          >
                            <Check className="h-3.5 w-3.5" />
                            Confirmar
                          </Button>
                        )}
                      {apt.status !== 'COMPLETED' &&
                        apt.status !== 'CANCELLED' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              statusMutation.mutate({
                                id: apt.id,
                                status: 'COMPLETED',
                              })
                            }
                          >
                            Completar
                          </Button>
                        )}
                      {apt.status !== 'CANCELLED' &&
                        apt.status !== 'COMPLETED' && (
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Cancelar cita"
                            onClick={() =>
                              statusMutation.mutate({
                                id: apt.id,
                                status: 'CANCELLED',
                              })
                            }
                          >
                            <X className="h-4 w-4 text-red-600" />
                          </Button>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {(freeSlotsQuery.data?.length ?? 0) > 0 && (
        <Card>
          <CardContent className="pt-4 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#2B2D31]">
              Espacios libres detectados ({dateFilter})
            </p>
            <div className="flex flex-wrap gap-2">
              {freeSlotsQuery.data?.slice(0, 12).map((slot, idx) => {
                const timeLabel = (
                  slot.startTimeLocal ??
                  slot.startTime ??
                  '09:00'
                ).slice(0, 5);
                return (
                  <button
                    key={`${timeLabel}-${slot.resourceId}-${idx}`}
                    type="button"
                    onClick={() => {
                      setStartTime(timeLabel);
                      setResourceId(slot.resourceId);
                      setModalOpen(true);
                    }}
                    className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-3 py-1.5 text-xs font-semibold text-[#2B2D31] hover:border-[#2B2D31] hover:bg-[#FFC93C]/25 cursor-pointer"
                  >
                    {timeLabel} · {slot.resourceName}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Agendar nueva cita"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <Label>Cliente</Label>
            <button
              type="button"
              onClick={() => setInlineNewCustomer((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B2D31] underline decoration-[#FFC93C] decoration-2 cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5" />
              {inlineNewCustomer ? 'Elegir existente' : 'Alta rapida inline'}
            </button>
          </div>

          {inlineNewCustomer ? (
            <div className="grid grid-cols-2 gap-2.5">
              <Input
                placeholder="Nombre completo"
                value={newCustomerName}
                onChange={(e) => setNewCustomerName(e.target.value)}
                required
              />
              <Input
                placeholder="Telefono WhatsApp"
                value={newCustomerPhone}
                onChange={(e) => setNewCustomerPhone(e.target.value)}
                required
              />
            </div>
          ) : (
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm"
              required
            >
              <option value="">Selecciona un cliente...</option>
              {(customersQuery.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.phone})
                </option>
              ))}
            </select>
          )}

          {((resourcesQuery.data?.length ?? 0) === 0 ||
            (servicesQuery.data?.length ?? 0) === 0) && (
            <div className="rounded-xl border border-[#FFC93C] bg-[#FFC93C]/15 p-3 text-xs text-[#2B2D31] space-y-1.5">
              <p className="font-semibold">
                Faltan datos para agendar una cita:
              </p>
              <div className="flex flex-wrap gap-3 underline decoration-[#2B2D31]/40">
                {(resourcesQuery.data?.length ?? 0) === 0 && (
                  <Link to="/resources" onClick={() => setModalOpen(false)}>
                    Agregar colaborador
                  </Link>
                )}
                {(servicesQuery.data?.length ?? 0) === 0 && (
                  <Link to="/services" onClick={() => setModalOpen(false)}>
                    Agregar servicio
                  </Link>
                )}
                <Link to="/onboarding" onClick={() => setModalOpen(false)}>
                  Ir al Onboarding
                </Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Colaborador</Label>
              <select
                value={resourceId || resourcesQuery.data?.[0]?.id || ''}
                onChange={(e) => setResourceId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm"
              >
                {(resourcesQuery.data ?? []).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Servicio</Label>
              <select
                value={serviceId || servicesQuery.data?.[0]?.id || ''}
                onChange={(e) => setServiceId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm"
              >
                {(servicesQuery.data ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (${s.price})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {((resourcesQuery.data?.length ?? 0) === 0 ||
            (servicesQuery.data?.length ?? 0) === 0) && (
            <div className="rounded-xl border border-[#FFC93C] bg-[#FFC93C]/15 p-3 text-xs text-[#2B2D31] space-y-1.5">
              <p className="font-semibold">
                Faltan datos para agendar una cita:
              </p>
              <div className="flex flex-wrap gap-3 underline decoration-[#2B2D31]/40">
                {(resourcesQuery.data?.length ?? 0) === 0 && (
                  <Link to="/resources" onClick={() => setModalOpen(false)}>
                    Agregar colaborador
                  </Link>
                )}
                {(servicesQuery.data?.length ?? 0) === 0 && (
                  <Link to="/services" onClick={() => setModalOpen(false)}>
                    Agregar servicio
                  </Link>
                )}
                <Link to="/onboarding" onClick={() => setModalOpen(false)}>
                  Ir al Onboarding
                </Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Hora inicio</Label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Notas</Label>
              <Input
                placeholder="Opcional"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Agendando...' : 'Guardar cita'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
