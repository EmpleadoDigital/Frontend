import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Briefcase, Clock, Plus, Trash2 } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { servicesApi } from '@/modules/services/services/services.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

export function ServicesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [durationMin, setDurationMin] = useState('45');
  const [price, setPrice] = useState('250');
  const [error, setError] = useState<string | null>(null);

  const servicesQuery = useQuery({
    queryKey: ['services'],
    queryFn: servicesApi.list,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      servicesApi.create({
        name: name.trim(),
        description: description.trim() || undefined,
        durationMin: Number(durationMin) || 30,
        price: Number(price) || 0,
      }),
    onSuccess: () => {
      setModalOpen(false);
      setName('');
      setDescription('');
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['services'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo crear el servicio.'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: servicesApi.remove,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });

  const services = servicesQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            Catalogo de Servicios
          </h1>
          <p className="mt-0.5 text-sm text-[#2B2D31]/65">
            Define duracion y precios de los servicios que agendas con tus
            clientes.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Nuevo servicio
        </Button>
      </div>

      <Card>
        <CardContent className="pt-5">
          {servicesQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-[#2B2D31]/60">
              Cargando servicios...
            </p>
          ) : services.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Briefcase className="mx-auto h-8 w-8 text-[#2B2D31]/35" />
              <p className="text-sm font-semibold text-[#2B2D31]">
                Aun no tienes servicios registrados
              </p>
              <p className="text-xs text-[#2B2D31]/60">
                Crea al menos un servicio para poder agendar citas.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[#2B2D31]">
                        {s.name}
                      </p>
                      <Badge variant="brand">
                        ${Number(s.price).toFixed(2)} MXN
                      </Badge>
                    </div>
                    {s.description && (
                      <p className="mt-1 text-xs text-[#2B2D31]/70">
                        {s.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#D9DADC]/70">
                    <span className="inline-flex items-center gap-1 text-xs text-[#2B2D31]/70">
                      <Clock className="h-3.5 w-3.5" />
                      {s.durationMin} min
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Eliminar servicio"
                      onClick={() => deleteMutation.mutate(s.id)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar nuevo servicio"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label>Nombre del servicio</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Corte y barba"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Descripcion (opcional)</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles breves del servicio"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Duracion (minutos)</Label>
              <Input
                type="number"
                min={5}
                value={durationMin}
                onChange={(e) => setDurationMin(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Precio (MXN)</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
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
              {createMutation.isPending ? 'Guardando...' : 'Guardar servicio'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
