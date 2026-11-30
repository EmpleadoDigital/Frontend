import { useNavigate } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';
import { usePlanLimitModalStore } from '@/core/billing/plan-limit.store';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export function UpgradeModal() {
  const navigate = useNavigate();
  const detail = usePlanLimitModalStore((s) => s.detail);
  const closeModal = usePlanLimitModalStore((s) => s.closeModal);

  return (
    <Modal
      open={Boolean(detail)}
      onClose={closeModal}
      title="Limite de plan alcanzado"
      description={detail?.message}
    >
      {detail && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#2B2D31]/60">
                Plan actual
              </p>
              <Badge variant="outline" className="mt-1">
                {detail.currentPlan}
              </Badge>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#2B2D31]/60">
                Plan requerido
              </p>
              <Badge variant="brand" className="mt-1">
                <Lock className="h-3 w-3" />
                {detail.requiredPlan}
              </Badge>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <Button variant="outline" onClick={closeModal}>
              Ahora no
            </Button>
            <Button
              onClick={() => {
                closeModal();
                navigate('/settings/billing');
              }}
            >
              Ver planes y actualizar
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
