import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Check, MapPin, Upload } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { tenantApi } from '@/modules/tenant/services/tenant.api';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';

export function BusinessProfilePage() {
  const queryClient = useQueryClient();
  const profileQuery = useQuery({
    queryKey: ['tenant', 'profile'],
    queryFn: tenantApi.getProfile,
  });

  const p = profileQuery.data;

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [customerLabelInput, setCustomerLabelInput] = useState<string | null>(null);
  const [resourceLabelInput, setResourceLabelInput] = useState<string | null>(null);
  const [addressInput, setAddressInput] = useState<string | null>(null);
  const [latInput, setLatInput] = useState<string | null>(null);
  const [lngInput, setLngInput] = useState<string | null>(null);
  const [arrivalNotesInput, setArrivalNotesInput] = useState<string | null>(null);
  const [bankClabe, setBankClabe] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const name = nameInput ?? p?.name ?? '';
  const customerLabel = customerLabelInput ?? p?.customerLabel ?? 'Cliente';
  const resourceLabel = resourceLabelInput ?? p?.resourceLabel ?? 'Recurso';
  const address = addressInput ?? p?.address ?? p?.addressText ?? '';
  const lat =
    latInput ?? (p?.lat !== null && p?.lat !== undefined ? String(p.lat) : '');
  const lng =
    lngInput ?? (p?.lng !== null && p?.lng !== undefined ? String(p.lng) : '');
  const arrivalNotes = arrivalNotesInput ?? p?.arrivalNotes ?? '';

  const updateMutation = useMutation({
    mutationFn: () =>
      tenantApi.updateProfile({
        name: name.trim() || undefined,
        customerLabel: customerLabel.trim() || undefined,
        resourceLabel: resourceLabel.trim() || undefined,
        address: address.trim() || undefined,
        lat: lat.trim() ? Number(lat) : undefined,
        lng: lng.trim() ? Number(lng) : undefined,
        arrivalNotes: arrivalNotes.trim() || undefined,
        bankClabe: bankClabe.trim() || undefined,
      }),
    onSuccess: () => {
      setError(null);
      setSaved(true);
      setBankClabe('');
      setTimeout(() => setSaved(false), 2500);
      void queryClient.invalidateQueries({ queryKey: ['tenant', 'profile'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo guardar el perfil.'));
    },
  });

  const logoMutation = useMutation({
    mutationFn: (file: File) => tenantApi.uploadLogo(file),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tenant', 'profile'] });
    },
  });

  const hasCoords = Boolean(lat.trim() && lng.trim());

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold text-[#2B2D31]">
          Perfil del Negocio y Ubicacion
        </h1>
        <p className="mt-1 text-sm text-[#2B2D31]/65">
          Configura nombre, ubicacion para el pin de Google Maps en WhatsApp,
          CLABE cifrada y logotipo.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#FFC93C]" />
              Datos Generales y Ubicacion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateMutation.mutate();
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label>Nombre del negocio</Label>
                <Input
                  value={name}
                  onChange={(e) => setNameInput(e.target.value)}
                  required
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Etiqueta de clientes</Label>
                  <Input
                    value={customerLabel}
                    onChange={(e) => setCustomerLabelInput(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Etiqueta de colaboradores</Label>
                  <Input
                    value={resourceLabel}
                    onChange={(e) => setResourceLabelInput(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Direccion completa</Label>
                <Input
                  value={address}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="Av. Reforma 222, CDMX"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Latitud (Google Maps)</Label>
                  <Input
                    type="number"
                    step="any"
                    value={lat}
                    onChange={(e) => setLatInput(e.target.value)}
                    placeholder="19.4326"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Longitud (Google Maps)</Label>
                  <Input
                    type="number"
                    step="any"
                    value={lng}
                    onChange={(e) => setLngInput(e.target.value)}
                    placeholder="-99.1332"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Referencias de llegada</Label>
                <Input
                  value={arrivalNotes}
                  onChange={(e) => setArrivalNotesInput(e.target.value)}
                  placeholder="Local azul junto a la farmacia"
                />
              </div>

              <div className="space-y-1.5">
                <Label>CLABE Interbancaria (cifrada AES-256-GCM)</Label>
                <Input
                  value={bankClabe}
                  onChange={(e) => setBankClabe(e.target.value)}
                  placeholder="18 digitos (dejar vacio para conservar actual)"
                  maxLength={18}
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="flex items-center gap-3">
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending
                    ? 'Guardando...'
                    : 'Guardar cambios'}
                </Button>
                {saved && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <Check className="h-4 w-4" />
                    Perfil actualizado
                  </span>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Logotipo del Negocio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {p?.logoUrl ? (
                <img
                  src={p.logoUrl}
                  alt="Logo"
                  className="h-24 w-24 rounded-2xl object-cover border border-[#D9DADC]"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[#2B2D31] text-[#FFC93C] font-extrabold text-xl">
                  ED
                </div>
              )}
              <label className="inline-flex items-center gap-2 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] px-3 py-2 text-xs font-semibold text-[#2B2D31] hover:bg-[#D9DADC]/40 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {logoMutation.isPending ? 'Subiendo...' : 'Subir logotipo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) logoMutation.mutate(file);
                  }}
                />
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#FFC93C]" />
                Vista previa del Pin
              </CardTitle>
            </CardHeader>
            <CardContent>
              {hasCoords ? (
                <div className="space-y-2">
                  <iframe
                    title="Mapa negocio"
                    className="h-40 w-full rounded-xl border border-[#D9DADC]"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(lat)},${encodeURIComponent(lng)}&z=15&output=embed`}
                  />
                  <p className="text-[11px] font-mono text-[#2B2D31]/65">
                    {lat}, {lng}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#2B2D31]/60">
                  Agrega latitud y longitud para previsualizar el pin que se
                  envia por WhatsApp al confirmar citas.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
