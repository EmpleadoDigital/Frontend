import { useState } from 'react';
import { MessageSquare, Users } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { usePlanAccess } from '@/modules/billing/hooks/usePlanAccess';
import {
  useActiveDiscountRules,
  useAudiencePreview,
  useCreatePromotion,
} from '@/modules/promotions/hooks/usePromotions';
import type { PromotionSegment } from '@/modules/promotions/types/promotions.types';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

interface PromotionBuilderModalProps {
  open: boolean;
  onClose: () => void;
}

const SEGMENTS: Array<{ value: PromotionSegment; label: string }> = [
  { value: 'ALL', label: 'TODOS (todos los clientes)' },
  { value: 'FREQUENT', label: 'FRECUENTE (2+ citas)' },
  { value: 'INACTIVE', label: 'INACTIVO (30+ dias sin visitar)' },
  { value: 'CUSTOM', label: 'PERSONALIZADO (seleccion manual)' },
];

export function PromotionBuilderModal({
  open,
  onClose,
}: PromotionBuilderModalProps) {
  const { hasFeature } = usePlanAccess();
  const canMassCampaign = hasFeature('promotions_campaign');
  const rulesQuery = useActiveDiscountRules();
  const createMutation = useCreatePromotion();

  const [title, setTitle] = useState('');
  const [messageTemplate, setMessageTemplate] = useState('');
  const [discountRuleId, setDiscountRuleId] = useState('');
  const [segment, setSegment] = useState<PromotionSegment>('ALL');
  const [tag, setTag] = useState('');
  const [slotStart, setSlotStart] = useState('');
  const [slotEnd, setSlotEnd] = useState('');
  const [error, setError] = useState<string | null>(null);

  const audienceQuery = useAudiencePreview({
    segment,
    tag,
    enabled: open && segment !== 'CUSTOM',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await createMutation.mutateAsync({
        title: title.trim(),
        messageTemplate: messageTemplate.trim(),
        discountRuleId: discountRuleId || undefined,
        targetSegment: segment,
        slotStart: slotStart ? new Date(slotStart).toISOString() : undefined,
        slotEnd: slotEnd ? new Date(slotEnd).toISOString() : undefined,
        source: 'MANUAL',
      });
      setTitle('');
      setMessageTemplate('');
      setDiscountRuleId('');
      setTag('');
      setSlotStart('');
      setSlotEnd('');
      onClose();
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'No se pudo crear la promocion.'),
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nueva Promocion Manual"
      description="Asocia una regla vigente, define tu segmento y previsualiza el mensaje WhatsApp."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Titulo de la promocion</Label>
          <Input
            placeholder="Ej. Jueves de Corte 15% OFF"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label>Mensaje para plantilla promocion_espacio_libre</Label>
          <textarea
            className="w-full min-h-24 rounded-xl border border-[#D9DADC] bg-white px-3.5 py-2.5 text-sm text-[#2B2D31] focus:border-[#2B2D31] focus:outline-none"
            placeholder="Tenemos un espacio libre hoy a las 4:00 PM con 15% de descuento en tu servicio."
            value={messageTemplate}
            onChange={(e) => setMessageTemplate(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Regla de descuento vigente (opcional)</Label>
            <select
              className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm text-[#2B2D31]"
              value={discountRuleId}
              onChange={(e) => setDiscountRuleId(e.target.value)}
            >
              <option value="">Sin regla vinculada</option>
              {(rulesQuery.data ?? []).map((rule) => (
                <option key={rule.id} value={rule.id}>
                  {rule.name} (
                  {rule.type === 'PERCENTAGE'
                    ? `${rule.value}%`
                    : `$${rule.value}`}
                  )
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Segmento objetivo</Label>
              {!canMassCampaign && (
                <Badge variant="warning" className="text-[10px]">
                  Masivo: Plan Pro
                </Badge>
              )}
            </div>
            <select
              className="h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3 text-sm text-[#2B2D31]"
              value={segment}
              onChange={(e) => setSegment(e.target.value as PromotionSegment)}
            >
              {SEGMENTS.map((seg) => (
                <option key={seg.value} value={seg.value}>
                  {seg.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Etiqueta (opcional)</Label>
            <Input
              placeholder="Ej. VIP"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Inicio hueco (opcional)</Label>
            <Input
              type="datetime-local"
              value={slotStart}
              onChange={(e) => setSlotStart(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Fin hueco (opcional)</Label>
            <Input
              type="datetime-local"
              value={slotEnd}
              onChange={(e) => setSlotEnd(e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#2B2D31] flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#FFC93C]" />
              Audiencia estimada
            </span>
            <Badge variant="brand">
              {audienceQuery.isLoading
                ? 'Calculando...'
                : `${audienceQuery.data?.total ?? 0} clientes`}
            </Badge>
          </div>

          <div className="rounded-lg border border-emerald-200 bg-white p-3 text-xs text-[#2B2D31] space-y-1">
            <p className="font-semibold text-emerald-700 flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              Vista previa WhatsApp
            </p>
            <p className="text-[#2B2D31]/80 whitespace-pre-wrap">
              Hola {'{{NombreCliente}}'},{' '}
              {title.trim() ? `*${title.trim()}*` : '*Promocion especial*'}
              {'\n'}
              {messageTemplate.trim() ||
                'Tu mensaje promocional aparecera aqui.'}
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Guardando...' : 'Crear borrador'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
