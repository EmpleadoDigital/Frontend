import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Receipt, ShoppingBag } from 'lucide-react';
import { apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { customersApi } from '@/modules/customers/services/customers.api';
import type { ProductItem } from '@/modules/products/pages/ProductsPage';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

interface SaleRecord {
  id: string;
  total: number;
  subtotal: number;
  discountTotal: number;
  paymentMethod: string;
  createdAt: string;
  customer?: { fullName: string } | null;
}

interface SalesSummary {
  totalRevenue?: number;
  grossMargin?: number;
  salesCount?: number;
}

export function SalesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'TRANSFER'>('CASH');
  const [error, setError] = useState<string | null>(null);

  const salesQuery = useQuery({
    queryKey: ['sales'],
    queryFn: async () => {
      const { data } = await apiClient.get('/sales');
      return unwrapArray<SaleRecord>(data);
    },
  });

  const summaryQuery = useQuery({
    queryKey: ['sales', 'summary'],
    queryFn: async () => {
      const { data } = await apiClient.get<SalesSummary>('/sales/summary');
      return data;
    },
  });

  const customersQuery = useQuery({
    queryKey: ['customers'],
    queryFn: () => customersApi.list(),
  });

  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data } = await apiClient.get('/products');
      return unwrapArray<ProductItem>(data);
    },
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiClient.post('/sales', {
        customerId: customerId || undefined,
        paymentMethod,
        items: productId
          ? [{ productId, quantity: Number(quantity) || 1 }]
          : [],
      }),
    onSuccess: () => {
      setModalOpen(false);
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['sales'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo registrar la venta.'));
    },
  });

  const sales = salesQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            Punto de Venta e Historial
          </h1>
          <p className="mt-0.5 text-sm text-[#2B2D31]/65">
            Registra ventas de productos con descuento automatico de inventario.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Registrar venta
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-[#2B2D31] text-white border-[#2B2D31]">
          <CardContent className="pt-5">
            <p className="text-xs text-[#D9DADC]/70">Ingresos Totales</p>
            <p className="mt-1 text-2xl font-extrabold text-[#FFC93C]">
              ${Number(summaryQuery.data?.totalRevenue ?? 0).toFixed(2)} MXN
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs text-[#2B2D31]/65">Margen Bruto</p>
            <p className="mt-1 text-2xl font-extrabold text-[#2B2D31]">
              ${Number(summaryQuery.data?.grossMargin ?? 0).toFixed(2)} MXN
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs text-[#2B2D31]/65">Tickets Registrados</p>
            <p className="mt-1 text-2xl font-extrabold text-[#2B2D31]">
              {summaryQuery.data?.salesCount ?? sales.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Receipt className="h-4 w-4 text-[#FFC93C]" />
            Historial de Ventas
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sales.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <ShoppingBag className="mx-auto h-8 w-8 text-[#2B2D31]/35" />
              <p className="text-sm font-semibold text-[#2B2D31]">
                Aun no hay ventas registradas
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D9DADC] text-[#2B2D31]/60 uppercase">
                    <th className="py-2 pr-4 font-semibold">Cliente</th>
                    <th className="py-2 pr-4 font-semibold">Metodo</th>
                    <th className="py-2 pr-4 font-semibold">Total</th>
                    <th className="py-2 font-semibold">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9DADC]/60">
                  {sales.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-4 font-semibold">
                        {s.customer?.fullName || 'Publico general'}
                      </td>
                      <td className="py-2.5 pr-4">
                        <Badge variant="outline">{s.paymentMethod}</Badge>
                      </td>
                      <td className="py-2.5 pr-4 font-mono font-bold">
                        ${Number(s.total).toFixed(2)} MXN
                      </td>
                      <td className="py-2.5 text-[#2B2D31]/70">
                        {new Date(s.createdAt).toLocaleString('es-MX')}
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
        title="Registrar venta rapida"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label>Cliente (opcional)</Label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm"
            >
              <option value="">Publico general</option>
              {(customersQuery.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label>Producto</Label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm"
                required
              >
                <option value="">Selecciona producto...</option>
                {(productsQuery.data ?? []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${Number(p.salePrice)} · Stock {p.stock})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Cantidad</Label>
              <Input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Metodo de pago</Label>
            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as 'CASH' | 'CARD' | 'TRANSFER')
              }
              className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm"
            >
              <option value="CASH">Efectivo</option>
              <option value="CARD">Tarjeta</option>
              <option value="TRANSFER">Transferencia</option>
            </select>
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
              {createMutation.isPending ? 'Registrando...' : 'Cobrar venta'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
