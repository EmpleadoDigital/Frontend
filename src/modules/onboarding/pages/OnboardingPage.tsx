import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Building2, Check, Sparkles, UserCheck } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { onboardingApi } from '@/modules/onboarding/services/onboarding.api';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';

const BUSINESS_TYPES = [
  { code: 'BARBERSHOP', label: 'Barberia / Estetica', customer: 'Cliente', resource: 'Barbero' },
  { code: 'CLINIC', label: 'Clinica / Consultorio', customer: 'Paciente', resource: 'Doctor' },
  { code: 'SPA', label: 'Spa / Belleza', customer: 'Cliente', resource: 'Especialista' },
  { code: 'WORKSHOP', label: 'Taller / Servicio Tecnico', customer: 'Cliente', resource: 'Tecnico' },
  { code: 'OTHER', label: 'Otro Negocio Local', customer: 'Cliente', resource: 'Colaborador' },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [businessType, setBusinessType] = useState('BARBERSHOP');
  const [customerLabel, setCustomerLabel] = useState('Cliente');
  const [resourceLabel, setResourceLabel] = useState('Barbero');
  const [resourceName, setResourceName] = useState('Especialista Principal');
  const [serviceName, setServiceName] = useState('Servicio Principal');
  const [servicePrice, setServicePrice] = useState('250');
  const [serviceDuration, setServiceDuration] = useState('45');
  const [error, setError] = useState<string | null>(null);

  useQuery({
    queryKey: ['onboarding', 'templates'],
    queryFn: onboardingApi.getTemplates,
    retry: false,
  });

  const completeMutation = useMutation({
    mutationFn: () =>
      onboardingApi.complete({
        businessType,
        customerLabel: customerLabel.trim() || 'Cliente',
        resourceLabel: resourceLabel.trim() || 'Recurso',
        resources: [{ name: resourceName.trim() || 'Principal', color: '#FFC93C' }],
        services: [
          {
            name: serviceName.trim() || 'Servicio Base',
            durationMin: Number(serviceDuration) || 30,
            price: Number(servicePrice) || 200,
          },
        ],
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tenant', 'profile'] });
      navigate('/appointments', { replace: true });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo guardar el onboarding.'));
    },
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2B2D31]">
          Configuracion Inicial de tu Negocio
        </h1>
        <p className="mt-1 text-sm text-[#2B2D31]/65">
          Personaliza tu giro, vocabulario, primer colaborador y servicio base en 3 pasos.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { num: 1, title: '1. Giro' },
          { num: 2, title: '2. Etiquetas' },
          { num: 3, title: '3. Equipo y Servicio' },
        ].map((s) => (
          <div
            key={s.num}
            className={cn(
              'rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition-colors',
              step === s.num
                ? 'border-[#2B2D31] bg-[#2B2D31] text-[#FFC93C]'
                : step > s.num
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-[#D9DADC] bg-white text-[#2B2D31]/60',
            )}
          >
            {s.title}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {step === 1 && <Building2 className="h-5 w-5 text-[#FFC93C]" />}
            {step === 2 && <Sparkles className="h-5 w-5 text-[#FFC93C]" />}
            {step === 3 && <UserCheck className="h-5 w-5 text-[#FFC93C]" />}
            {step === 1
              ? 'Selecciona el giro de tu negocio'
              : step === 2
                ? 'Como llamas a tus clientes y equipo?'
                : 'Agrega tu primer recurso y servicio'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {step === 1 && (
            <div className="grid sm:grid-cols-2 gap-3">
              {BUSINESS_TYPES.map((bt) => (
                <button
                  key={bt.code}
                  type="button"
                  onClick={() => {
                    setBusinessType(bt.code);
                    setCustomerLabel(bt.customer);
                    setResourceLabel(bt.resource);
                  }}
                  className={cn(
                    'flex items-center justify-between rounded-xl border p-4 text-left text-sm font-semibold transition-all cursor-pointer',
                    businessType === bt.code
                      ? 'border-[#2B2D31] bg-[#FFC93C]/20 text-[#2B2D31]'
                      : 'border-[#D9DADC] bg-white hover:bg-[#F6F7F9]',
                  )}
                >
                  <span>{bt.label}</span>
                  {businessType === bt.code && (
                    <Check className="h-4 w-4 text-[#2B2D31]" />
                  )}
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Etiqueta para clientes</Label>
                <Input
                  value={customerLabel}
                  onChange={(e) => setCustomerLabel(e.target.value)}
                  placeholder="Ej. Paciente, Cliente, Alumno"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Etiqueta para colaboradores</Label>
                <Input
                  value={resourceLabel}
                  onChange={(e) => setResourceLabel(e.target.value)}
                  placeholder="Ej. Doctor, Barbero, Estilista"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Nombre de tu primer {resourceLabel}</Label>
                <Input
                  value={resourceName}
                  onChange={(e) => setResourceName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Nombre del servicio inicial</Label>
                <Input
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Duracion (min)</Label>
                  <Input
                    type="number"
                    min={5}
                    value={serviceDuration}
                    onChange={(e) => setServiceDuration(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Precio (MXN)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={servicePrice}
                    onChange={(e) => setServicePrice(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              disabled={step === 1}
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
            >
              Anterior
            </Button>

            {step < 3 ? (
              <Button onClick={() => setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s))}>
                Siguiente
              </Button>
            ) : (
              <Button
                onClick={() => completeMutation.mutate()}
                disabled={completeMutation.isPending}
              >
                {completeMutation.isPending
                  ? 'Guardando...'
                  : 'Finalizar configuracion'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
