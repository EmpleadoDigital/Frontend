import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Percent, Plus, Trash2 } from 'lucide-react';
import { apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

interface DiscountRuleItem {
  id: string;
  name: string;
  code?: string | null;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
  applicableScope: string;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export function DiscountsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [type, setType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [value, setValue] = useState('15');
  const [startsAt, setStartsAt] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [endsAt, setEndsAt] = useState('2026-12-31');
  const [error, setError] = useState<string | null>(null);

  const rulesQuery = useQuery({
    queryKey: ['discount-rules'],
    queryFn: async () => {
      const { data } = await apiClient.get('/discount-rules');
      return unwrapArray<DiscountRuleItem>(data);
    },
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiClient.post('/discount-rules', {
        name: name.trim(),
        code: code.trim() || undefined,
        type,
        value: Number(value) || 10,
        applicableScope: 'ALL',
        startsAt: new Date(`${startsAt}T00:00:00`).toISOString(),
        endsAt: new Date(`${endsAt}T23:59:59`).toISOString(),
      }),
    onSuccess: () => {
      setModalOpen(false);
      setName('');
      setCode('');
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['discount-rules'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo crear el descuento.'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/discount-rules/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['discount-rules'] });
    },
  });

  const rules = rulesQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            Reglas de Descuento
          </h1>
          <p className="mt-0.5 text-sm text-[#2B2D31]/65">
            Solo los descuentos vigentes aqui pueden ser recomendados por el
            Copiloto Gemini.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Nueva regla
        </Button>
      </div>

      <Card>
        <CardContent className="pt-5">
          {rules.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Percent className="mx-auto h-8 w-8 text-[#2B2D31]/35" />
              <p className="text-sm font-semibold text-[#2B2D31]">
                Sin reglas de descuento registradas
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {rules.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#2B2D31]">
                        {r.name}
                      </p>
                      {r.code && (
                        <code className="text-[11px] font-mono text-[#2B2D31]/70">
                          {r.code}
                        </code>
                      )}
                    </div>
                    <Badge variant="brand">
                      {r.type === 'PERCENTAGE'
                        ? `${Number(r.value)}%`
                        : `$${Number(r.value)}`}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#D9DADC]/70 text-xs text-[#2B2D31]/70">
                    <span>
                      Hasta {new Date(r.endsAt).toLocaleDateString('es-MX')}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(r.id)}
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
        title="Crear regla de descuento"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label>Nombre de la promocion</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Promo Martes 15%"
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <select
                value={type}
                onChange={(e) =>
                  setType(e.target.value as 'PERCENTAGE' | 'FIXED')
                }
                className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-2.5 text-sm"
              >
                <option value="PERCENTAGE">%</option>
                <option value="FIXED">Monto $</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Valor</Label>
              <Input
                type="number"
                step="0.01"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Codigo</Label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="MARTES15"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Vigencia desde</Label>
              <Input
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Vigencia hasta</Label>
              <Input
                type="date"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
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
              {createMutation.isPending ? 'Guardando...' : 'Guardar regla'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
