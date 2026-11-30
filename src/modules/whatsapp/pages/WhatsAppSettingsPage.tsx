import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Check,
  MessageCircle,
  RefreshCw,
  Send,
} from 'lucide-react';
import { apiClient } from '@/core/http/api-client';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { FeatureGate } from '@/modules/billing/components/FeatureGate';
import { WhatsAppSetupTutorialModal } from '@/modules/whatsapp/components/WhatsAppSetupTutorialModal';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input, Label } from '@/shared/ui/Input';

interface WhatsAppChannelData {
  id?: string;
  phoneNumberId?: string;
  wabaId?: string;
  displayPhone?: string;
  webhookVerified?: boolean;
  isActive?: boolean;
  templatesSyncedJson?: Array<{
    name: string;
    language: string;
    status: string;
  }>;
}

export function WhatsAppSettingsPage() {
  const queryClient = useQueryClient();
  const [phoneNumberId, setPhoneNumberId] = useState('');
  const [wabaId, setWabaId] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [testTo, setTestTo] = useState('');
  const [testText, setTestText] = useState('Prueba real desde Empleado Digital');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tutorialForceOpen, setTutorialForceOpen] = useState(false);
  const [dismissedThisVisit, setDismissedThisVisit] = useState(false);

  const channelQuery = useQuery({
    queryKey: ['whatsapp', 'channel'],
    queryFn: async () => {
      const { data } = await apiClient.get<WhatsAppChannelData>(
        '/whatsapp/channel',
      );
      return data;
    },
    retry: false,
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      apiClient.put('/whatsapp/channel', {
        phoneNumberId: phoneNumberId.trim(),
        wabaId: wabaId.trim(),
        accessToken: accessToken.trim(),
      }),
    onSuccess: () => {
      setError(null);
      setStatusMsg('Canal Meta WhatsApp verificado y guardado.');
      setAccessToken('');
      void queryClient.invalidateQueries({ queryKey: ['whatsapp', 'channel'] });
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'No se pudo conectar el canal.'));
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => apiClient.post('/whatsapp/templates/sync', {}),
    onSuccess: () => {
      setStatusMsg('Plantillas sincronizadas desde Meta WABA.');
      void queryClient.invalidateQueries({ queryKey: ['whatsapp', 'channel'] });
    },
  });

  const testMutation = useMutation({
    mutationFn: () =>
      apiClient.post('/whatsapp/test-send', {
        to: testTo.trim(),
        text: testText.trim(),
      }),
    onSuccess: () => {
      setError(null);
      setStatusMsg('Mensaje de prueba enviado por Meta Cloud API.');
    },
    onError: (err) => {
      setError(extractApiErrorMessage(err, 'Fallo el envio de prueba.'));
    },
  });

  const isConfigured = Boolean(channelQuery.data?.isActive);
  const tutorialOpen =
    tutorialForceOpen ||
    (!channelQuery.isLoading && !isConfigured && !dismissedThisVisit);

  const handleCloseTutorial = () => {
    setTutorialForceOpen(false);
    setDismissedThisVisit(true);
  };

  return (
    <FeatureGate
      feature="whatsapp_automation"
      requiredPlanLabel="Plan Basico o Pro"
      title="Configuracion Real Meta WhatsApp Cloud API"
      description="Conecta tu Phone Number ID, WABA ID y Token permanente cifrado con AES-256-GCM."
    >
      <div className="space-y-6 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#2B2D31]">
              Canal Meta WhatsApp Cloud API
            </h1>
            <p className="mt-0.5 text-sm text-[#2B2D31]/65">
              Administra credenciales, sincroniza plantillas y prueba envios al
              celular.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTutorialForceOpen(true)}
            >
              <BookOpen className="h-4 w-4" />
              Ver tutorial paso a paso
            </Button>
            {isConfigured && (
              <Badge variant="success">
                Conectado ({channelQuery.data?.displayPhone})
              </Badge>
            )}
          </div>
        </div>

        {statusMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            <Check className="h-4 w-4" />
            {statusMsg}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageCircle className="h-4 w-4 text-[#FFC93C]" />
                Credenciales Meta WABA
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveMutation.mutate();
                }}
                className="space-y-3.5"
              >
                <div className="space-y-1.5">
                  <Label>Phone Number ID</Label>
                  <Input
                    value={phoneNumberId}
                    onChange={(e) => setPhoneNumberId(e.target.value)}
                    placeholder={channelQuery.data?.phoneNumberId || 'Ej. 1049...'}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>WABA ID</Label>
                  <Input
                    value={wabaId}
                    onChange={(e) => setWabaId(e.target.value)}
                    placeholder={channelQuery.data?.wabaId || 'Ej. 2094...'}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Access Token permanente</Label>
                  <Input
                    type="password"
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    placeholder="EAA..."
                    required
                  />
                </div>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending
                    ? 'Verificando...'
                    : 'Guardar y verificar canal'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">
                  Plantillas y Prueba Real
                </CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => syncMutation.mutate()}
                  disabled={syncMutation.isPending}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sincronizar
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  testMutation.mutate();
                }}
                className="space-y-3"
              >
                <div className="space-y-1.5">
                  <Label>Numero destino de prueba (E.164)</Label>
                  <Input
                    value={testTo}
                    onChange={(e) => setTestTo(e.target.value)}
                    placeholder="+5215512345678"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Mensaje</Label>
                  <Input
                    value={testText}
                    onChange={(e) => setTestText(e.target.value)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={testMutation.isPending}
                >
                  <Send className="h-3.5 w-3.5" />
                  Enviar prueba al celular
                </Button>
              </form>

              {(channelQuery.data?.templatesSyncedJson?.length ?? 0) > 0 && (
                <div className="pt-3 border-t border-[#D9DADC] space-y-1.5">
                  <p className="text-xs font-bold text-[#2B2D31]">
                    Plantillas sincronizadas:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {channelQuery.data?.templatesSyncedJson?.map((t) => (
                      <Badge key={t.name} variant="outline">
                        {t.name} ({t.status})
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <WhatsAppSetupTutorialModal
        open={tutorialOpen}
        onClose={handleCloseTutorial}
      />
    </FeatureGate>
  );
}
