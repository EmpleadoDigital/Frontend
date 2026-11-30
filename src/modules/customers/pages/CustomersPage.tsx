import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2, Users } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { customersApi } from '@/modules/customers/services/customers.api';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

export function CustomersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [tagsRaw, setTagsRaw] = useState('FRECUENTE');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const customersQuery = useQuery({
    queryKey: ['customers', search],
    queryFn: () => customersApi.list(search.trim() || undefined),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      customersApi.create({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        tags: tagsRaw
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        notes: notes.trim() || undefined,
      }),
    onSuccess: () => {
      setModalOpen(false);
      setFullName('');
      setPhone('');
      setEmail('');
      setNotes('');
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo registrar el cliente.'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: customersApi.remove,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });

  const customers = customersQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            Directorio de Clientes
          </h1>
          <p className="mt-0.5 text-sm text-[#2B2D31]/65">
            Gestiona contactos, telefonos WhatsApp E.164, etiquetas y visitas.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Nuevo cliente
        </Button>
      </div>

      <Card>
        <CardContent className="pt-5 space-y-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#2B2D31]/45" />
            <Input
              placeholder="Buscar por nombre o telefono..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {customersQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-[#2B2D31]/60">
              Cargando clientes...
            </p>
          ) : customers.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Users className="mx-auto h-8 w-8 text-[#2B2D31]/35" />
              <p className="text-sm font-semibold text-[#2B2D31]">
                Sin clientes registrados
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D9DADC] text-[#2B2D31]/60 uppercase">
                    <th className="py-2.5 pr-4 font-semibold">Nombre</th>
                    <th className="py-2.5 pr-4 font-semibold">WhatsApp</th>
                    <th className="py-2.5 pr-4 font-semibold">Etiquetas</th>
                    <th className="py-2.5 pr-4 font-semibold">Visitas</th>
                    <th className="py-2.5 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9DADC]/60">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F6F7F9]">
                      <td className="py-3 pr-4 font-semibold text-[#2B2D31]">
                        <Link
                          to={`/customers/${c.id}`}
                          className="hover:underline decoration-[#FFC93C] decoration-2"
                        >
                          {c.fullName}
                        </Link>
                        {c.email && (
                          <div className="text-[11px] font-normal text-[#2B2D31]/60">
                            {c.email}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4 font-mono text-[#2B2D31]/80">
                        {c.phone}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap gap-1">
                          {(c.tags ?? []).map((t) => (
                            <Badge key={t} variant="brand">
                              {t}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono">{c.totalVisits}</td>
                      <td className="py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Eliminar cliente"
                          onClick={() => deleteMutation.mutate(c.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar nuevo cliente"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label>Nombre completo</Label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Juan Perez"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Telefono WhatsApp</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+5215512345678"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Correo (opcional)</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="juan@correo.mx"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Etiquetas (separadas por coma)</Label>
            <Input
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="VIP, FRECUENTE"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Notas</Label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preferencias del cliente"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Guardando...' : 'Guardar cliente'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
