import { useState } from 'react';
import {
  CalendarCheck,
  Megaphone,
  Plus,
  Send,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { FeatureGate } from '@/modules/billing/components/FeatureGate';
import { usePlanAccess } from '@/modules/billing/hooks/usePlanAccess';
import { PromotionBuilderModal } from '@/modules/promotions/components/PromotionBuilderModal';
import {
  usePromotionCustomers,
  usePromotionsList,
  useSendPromotion,
} from '@/modules/promotions/hooks/usePromotions';
import type { PromotionCampaignItem } from '@/modules/promotions/types/promotions.types';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

export function PromotionsPage() {
  const { hasFeature } = usePlanAccess();
  const canWhatsApp = hasFeature('whatsapp_automation');
  const campaignsQuery = usePromotionsList();
  const customersQuery = usePromotionCustomers();
  const sendMutation = useSendPromotion();

  const [builderOpen, setBuilderOpen] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'MANUAL' | 'COPILOT'>(
    'ALL',
  );
  const [sendingTarget, setSendingTarget] =
    useState<PromotionCampaignItem | null>(null);
  const [singleCustomerId, setSingleCustomerId] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const campaigns = (campaignsQuery.data ?? []).filter((c) =>
    sourceFilter === 'ALL' ? true : c.source === sourceFilter,
  );

  const totalSent = (campaignsQuery.data ?? []).reduce(
    (sum, c) => sum + c.recipientsCount,
    0,
  );
  const totalRecovered = (campaignsQuery.data ?? []).reduce(
    (sum, c) => sum + c.bookingsConverted,
    0,
  );

  const handleSingleSend = async () => {
    if (!sendingTarget || !singleCustomerId) return;
    setSendError(null);
    try {
      const res = await sendMutation.mutateAsync({
        campaignId: sendingTarget.id,
        payload: { recipientCustomerId: singleCustomerId },
      });
      setSendingTarget(null);
      setSingleCustomerId('');
      setFeedback(
        `Promocion enviada individualmente a ${res.sent} cliente(s).`,
      );
    } catch (err) {
      setSendError(
        extractApiErrorMessage(err, 'No se pudo enviar la promocion.'),
      );
    }
  };

  const handleMassSend = async () => {
    if (!sendingTarget) return;
    setSendError(null);
    try {
      const res = await sendMutation.mutateAsync({
        campaignId: sendingTarget.id,
        payload: {},
      });
      setSendingTarget(null);
      setFeedback(
        `Campana segmentada enviada: ${res.sent} mensajes exitosos de ${res.totalTargeted} destinatarios.`,
      );
    } catch (err) {
      setSendError(
        extractApiErrorMessage(err, 'No se pudo enviar la campana masiva.'),
      );
    }
  };

  return (
    <FeatureGate
      feature="whatsapp_automation"
      requiredPlanLabel="Plan Basico"
      title="Promociones y Campanas Dirigidas"
      description="En Plan Basico envia promociones individuales manuales por WhatsApp; en Plan Pro desbloquea campanas segmentadas masivas."
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#2B2D31]">
              Promociones y Campanas
            </h1>
            <p className="mt-0.5 text-sm text-[#2B2D31]/65">
              Crea ofertas manuales, segmenta clientes y llena espacios libres por WhatsApp.
            </p>
          </div>
          <Button onClick={() => setBuilderOpen(true)}>
            <Plus className="h-4 w-4" />
            Nueva promocion
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="pt-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2B2D31] text-[#FFC93C]">
                <Megaphone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-[#2B2D31]/60">Total campanas</p>
                <p className="text-xl font-extrabold text-[#2B2D31]">
                  {campaignsQuery.data?.length ?? 0}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFC93C]/20 text-[#2B2D31]">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-[#2B2D31]/60">Envios reales</p>
                <p className="text-xl font-extrabold text-[#2B2D31]">
                  {totalSent}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-[#2B2D31]/60">Citas recuperadas</p>
                <p className="text-xl font-extrabold text-[#2B2D31]">
                  {totalRecovered}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
            {feedback}
          </div>
        )}

        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle>Historial de Promociones ({campaigns.length})</CardTitle>
            <div className="flex gap-1.5">
              {(['ALL', 'MANUAL', 'COPILOT'] as const).map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSourceFilter(src)}
                  className={
                    sourceFilter === src
                      ? 'rounded-lg bg-[#2B2D31] px-3 py-1.5 text-xs font-semibold text-[#FFC93C] cursor-pointer'
                      : 'rounded-lg border border-[#D9DADC] bg-white px-3 py-1.5 text-xs font-medium text-[#2B2D31]/75 hover:bg-[#F6F7F9] cursor-pointer'
                  }
                >
                  {src === 'ALL' ? 'Todas' : src}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            {campaignsQuery.isLoading ? (
              <p className="py-6 text-sm text-[#2B2D31]/60">
                Cargando promociones...
              </p>
            ) : campaigns.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Megaphone className="mx-auto h-8 w-8 text-[#2B2D31]/30" />
                <p className="text-sm font-semibold text-[#2B2D31]">
                  Aun no hay promociones registradas
                </p>
                <p className="text-xs text-[#2B2D31]/60">
                  Crea tu primera promocion manual o aprueba una sugerida por el Copiloto Gemini.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {campaigns.map((camp) => (
                  <div
                    key={camp.id}
                    className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#2B2D31]">
                          {camp.title}
                        </span>
                        <Badge
                          variant={
                            camp.source === 'COPILOT' ? 'brand' : 'outline'
                          }
                        >
                          {camp.source === 'COPILOT' && (
                            <Sparkles className="h-3 w-3 mr-1" />
                          )}
                          {camp.source}
                        </Badge>
                        <Badge
                          variant={
                            camp.status === 'SENT' ? 'success' : 'warning'
                          }
                        >
                          {camp.status}
                        </Badge>
                        <Badge variant="outline">{camp.targetSegment}</Badge>
                      </div>
                      <p className="text-xs text-[#2B2D31]/75 line-clamp-2">
                        {camp.messageTemplate}
                      </p>
                      <div className="flex flex-wrap gap-4 text-[11px] text-[#2B2D31]/60 pt-1">
                        <span>
                          Envios: <strong>{camp.recipientsCount}</strong>
                        </span>
                        <span>
                          Convertidas: <strong>{camp.bookingsConverted}</strong>
                        </span>
                        {camp.discountRule && (
                          <span>
                            Regla: <strong>{camp.discountRule.name}</strong>
                          </span>
                        )}
                      </div>
                    </div>

                    {camp.status === 'DRAFT' && canWhatsApp && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setSendingTarget(camp);
                          setSendError(null);
                        }}
                      >
                        <Send className="h-3.5 w-3.5" />
                        Enviar por WhatsApp
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <PromotionBuilderModal
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
      />

      <Modal
        open={Boolean(sendingTarget)}
        onClose={() => setSendingTarget(null)}
        title="Enviar Promocion por WhatsApp"
        description={sendingTarget?.title}
      >
        {sendingTarget && (
          <div className="space-y-5">
            <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#2B2D31] flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-[#FFC93C]" />
                  Envio individual manual (Plan Basico y Pro)
                </p>
                <Badge variant="outline">1 cliente</Badge>
              </div>
              <div className="space-y-1.5">
                <Label>Selecciona un cliente</Label>
                <select
                  className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm text-[#2B2D31]"
                  value={singleCustomerId}
                  onChange={(e) => setSingleCustomerId(e.target.value)}
                >
                  <option value="">-- Elige un cliente --</option>
                  {(customersQuery.data ?? []).map((cust) => (
                    <option key={cust.id} value={cust.id}>
                      {cust.fullName} ({cust.phone})
                    </option>
                  ))}
                </select>
              </div>
              <Button
                size="sm"
                disabled={!singleCustomerId || sendMutation.isPending}
                onClick={() => void handleSingleSend()}
              >
                <Send className="h-3.5 w-3.5" />
                Enviar a este cliente
              </Button>
            </div>

            <FeatureGate
              feature="promotions_campaign"
              requiredPlanLabel="Plan Pro"
              title="Campana Masiva Segmentada (Plan Pro)"
              description={`Envia automaticamente esta oferta a todo el segmento ${sendingTarget.targetSegment} mediante Meta WhatsApp.`}
            >
              <div className="rounded-xl border border-[#FFC93C]/50 bg-[#2B2D31] p-4 text-white space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-[#FFC93C]" />
                    Difusion por segmento ({sendingTarget.targetSegment})
                  </p>
                  <Badge variant="brand">Plan Pro</Badge>
                </div>
                <p className="text-xs text-[#D9DADC]/80">
                  Se enviara la plantilla oficial promocion_espacio_libre a todos los destinatarios del segmento.
                </p>
                <Button
                  className="w-full"
                  disabled={sendMutation.isPending}
                  onClick={() => void handleMassSend()}
                >
                  <Megaphone className="h-4 w-4" />
                  {sendMutation.isPending
                    ? 'Enviando campana...'
                    : `Lanzar campana (${sendingTarget.targetSegment})`}
                </Button>
              </div>
            </FeatureGate>

            {sendError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {sendError}
              </div>
            )}
          </div>
        )}
      </Modal>
    </FeatureGate>
  );
}
