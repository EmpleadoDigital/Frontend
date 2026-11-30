import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, UserCog, Users } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { FeatureGate } from '@/modules/billing/components/FeatureGate';
import { resourcesApi } from '@/modules/resources/services/resources.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

export function ResourcesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [typeLabel, setTypeLabel] = useState('');
  const [color, setColor] = useState('#FFC93C');
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const resourcesQuery = useQuery({
    queryKey: ['resources'],
    queryFn: resourcesApi.list,
  });

  const staffQuery = useQuery({
    queryKey: ['resources', 'staff'],
    queryFn: resourcesApi.listStaff,
    retry: false,
  });

  const createStaffMutation = useMutation({
    mutationFn: () =>
      resourcesApi.createStaff({
        fullName: staffName.trim(),
        email: staffEmail.trim(),
        password: staffPassword,
      }),
    onSuccess: () => {
      setStaffModalOpen(false);
      setStaffName('');
      setStaffEmail('');
      setStaffPassword('');
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['resources', 'staff'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo crear el usuario STAFF.'));
    },
  });

  const createMutation = useMutation({
    mutationFn: () =>
      resourcesApi.create({
        name: name.trim(),
        typeLabel: typeLabel.trim() || undefined,
        color,
      }),
    onSuccess: () => {
      setModalOpen(false);
      setName('');
      setTypeLabel('');
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['resources'] });
      void queryClient.invalidateQueries({ queryKey: ['plans-usage'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo crear el colaborador.'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: resourcesApi.remove,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['resources'] });
      void queryClient.invalidateQueries({ queryKey: ['plans-usage'] });
    },
  });

  const resources = resourcesQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            Colaboradores y Recursos
          </h1>
          <p className="mt-0.5 text-sm text-[#2B2D31]/65">
            Administra las personas, cabinas o estaciones reservables de tu
            negocio.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Nuevo colaborador
        </Button>
      </div>

      <Card>
        <CardContent className="pt-5">
          {resourcesQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-[#2B2D31]/60">
              Cargando colaboradores...
            </p>
          ) : resources.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <UserCog className="mx-auto h-8 w-8 text-[#2B2D31]/35" />
              <p className="text-sm font-semibold text-[#2B2D31]">
                Aun no tienes colaboradores registrados
              </p>
              <p className="text-xs text-[#2B2D31]/60">
                Agrega al menos uno para poder agendar citas.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {resources.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-[#2B2D31]/20"
                      style={{ backgroundColor: r.color || '#FFC93C' }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#2B2D31]">
                        {r.name}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        {r.typeLabel && (
                          <Badge variant="outline">{r.typeLabel}</Badge>
                        )}
                        <Badge variant={r.isActive ? 'success' : 'default'}>
                          {r.isActive ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Eliminar colaborador"
                    onClick={() => deleteMutation.mutate(r.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Agregar colaborador o recurso"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label>Nombre</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Mateo Barbero"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Rol / Etiqueta (opcional)</Label>
              <Input
                value={typeLabel}
                onChange={(e) => setTypeLabel(e.target.value)}
                placeholder="Ej. Barbero, Doctor"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Color en agenda</Label>
              <Input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 p-1 cursor-pointer"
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
              {createMutation.isPending ? 'Guardando...' : 'Guardar'}
            </Button>
          </div>
        </form>
      </Modal>

      <FeatureGate
        feature="multi_user"
        requiredPlanLabel="Plan Pro"
        title="Equipo STAFF (Multi-Usuario)"
        description="Crea cuentas de acceso para tus colaboradores con visibilidad limitada a su agenda."
      >
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4 text-[#FFC93C]" />
                Usuarios STAFF ({staffQuery.data?.length ?? 0})
              </CardTitle>
              <Button size="sm" onClick={() => setStaffModalOpen(true)}>
                <Plus className="h-4 w-4" />
                Agregar STAFF
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {(staffQuery.data?.length ?? 0) === 0 ? (
              <p className="text-sm text-[#2B2D31]/60">
                No hay usuarios STAFF registrados.
              </p>
            ) : (
              <div className="space-y-2">
                {staffQuery.data?.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#2B2D31]">{st.fullName}</p>
                      <p className="text-[#2B2D31]/65">{st.email}</p>
                    </div>
                    <Badge variant={st.isActive ? 'success' : 'default'}>
                      {st.role}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </FeatureGate>

      <Modal
        open={staffModalOpen}
        onClose={() => setStaffModalOpen(false)}
        title="Agregar miembro STAFF"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createStaffMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label>Nombre completo</Label>
            <Input
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Correo</Label>
            <Input
              type="email"
              value={staffEmail}
              onChange={(e) => setStaffEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contrasena inicial</Label>
            <Input
              type="password"
              minLength={8}
              value={staffPassword}
              onChange={(e) => setStaffPassword(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setStaffModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createStaffMutation.isPending}>
              {createStaffMutation.isPending ? 'Creando...' : 'Crear STAFF'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
