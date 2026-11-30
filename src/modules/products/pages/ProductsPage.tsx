import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Package, Plus, Trash2 } from 'lucide-react';
import { apiClient } from '@/core/http/api-client';
import { unwrapArray } from '@/core/http/unwrap';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

export interface ProductItem {
  id: string;
  sku?: string | null;
  name: string;
  category?: string | null;
  costPrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
  isActive: boolean;
}

export function ProductsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('');
  const [costPrice, setCostPrice] = useState('100');
  const [salePrice, setSalePrice] = useState('220');
  const [stock, setStock] = useState('10');
  const [minStock, setMinStock] = useState('3');
  const [error, setError] = useState<string | null>(null);

  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data } = await apiClient.get('/products');
      return unwrapArray<ProductItem>(data);
    },
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiClient.post('/products', {
        name: name.trim(),
        sku: sku.trim() || undefined,
        category: category.trim() || undefined,
        costPrice: Number(costPrice) || 0,
        salePrice: Number(salePrice) || 0,
        stock: Number(stock) || 0,
        minStock: Number(minStock) || 0,
      }),
    onSuccess: () => {
      setModalOpen(false);
      setName('');
      setSku('');
      setCategory('');
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo crear el producto.'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/products/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });

  const products = productsQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            Catalogo de Productos e Inventario
          </h1>
          <p className="mt-0.5 text-sm text-[#2B2D31]/65">
            Controla stock, alertas de bajo inventario y margen de ganancia.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Nuevo producto
        </Button>
      </div>

      <Card>
        <CardContent className="pt-5">
          {productsQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-[#2B2D31]/60">
              Cargando productos...
            </p>
          ) : products.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Package className="mx-auto h-8 w-8 text-[#2B2D31]/35" />
              <p className="text-sm font-semibold text-[#2B2D31]">
                Sin productos registrados
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D9DADC] text-[#2B2D31]/60 uppercase">
                    <th className="py-2.5 pr-4 font-semibold">Producto</th>
                    <th className="py-2.5 pr-4 font-semibold">Costo / Venta</th>
                    <th className="py-2.5 pr-4 font-semibold">Margen</th>
                    <th className="py-2.5 pr-4 font-semibold">Stock</th>
                    <th className="py-2.5 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9DADC]/60">
                  {products.map((p) => {
                    const cost = Number(p.costPrice);
                    const sale = Number(p.salePrice);
                    const marginPct =
                      sale > 0 ? Math.round(((sale - cost) / sale) * 100) : 0;
                    const isLow = p.stock <= p.minStock;
                    return (
                      <tr key={p.id} className="hover:bg-[#F6F7F9]">
                        <td className="py-3 pr-4">
                          <p className="font-bold text-[#2B2D31]">{p.name}</p>
                          {p.sku && (
                            <p className="font-mono text-[11px] text-[#2B2D31]/60">
                              SKU: {p.sku}
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-4 font-mono">
                          ${cost.toFixed(2)} /{' '}
                          <strong>${sale.toFixed(2)}</strong>
                        </td>
                        <td className="py-3 pr-4">
                          <Badge variant="brand">{marginPct}%</Badge>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold">
                              {p.stock}
                            </span>
                            {isLow && (
                              <Badge variant="danger">
                                <AlertTriangle className="h-3 w-3" />
                                Bajo stock
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(p.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar nuevo producto"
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
              placeholder="Ej. Pomada Mate"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>SKU (opcional)</Label>
              <Input value={sku} onChange={(e) => setSku(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Categoria (opcional)</Label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Costo (MXN)</Label>
              <Input
                type="number"
                step="0.01"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Precio venta (MXN)</Label>
              <Input
                type="number"
                step="0.01"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Stock inicial</Label>
              <Input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Stock minimo</Label>
              <Input
                type="number"
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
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
              {createMutation.isPending ? 'Guardando...' : 'Guardar producto'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
