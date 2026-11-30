import { Link } from 'react-router-dom';
import { Lock, Sparkles } from 'lucide-react';
import { usePlanAccess } from '@/modules/billing/hooks/usePlanAccess';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';

interface FeatureGateProps {
  feature: string;
  requiredPlanLabel?: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function FeatureGate({
  feature,
  requiredPlanLabel = 'Plan Basico o Pro',
  title,
  description,
  children,
}: FeatureGateProps) {
  const { hasFeature, isLoading, planName } = usePlanAccess();

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-[#D9DADC] bg-white p-8 text-center text-sm text-[#2B2D31]/60">
        Verificando permisos de tu plan...
      </div>
    );
  }

  if (hasFeature(feature)) {
    return <>{children}</>;
  }

  return (
    <Card className="border-2 border-dashed border-[#D9DADC] bg-white">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center max-w-lg mx-auto">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2B2D31] text-[#FFC93C] shadow-sm">
          <Lock className="h-6 w-6" />
        </div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="outline">Tu plan: {planName}</Badge>
          <Badge variant="brand">Requiere {requiredPlanLabel}</Badge>
        </div>
        <h3 className="text-xl font-bold text-[#2B2D31]">{title}</h3>
        <p className="mt-2 text-sm text-[#2B2D31]/70">{description}</p>
        <Link to="/settings/billing" className="mt-6">
          <Button size="lg">
            <Sparkles className="h-4 w-4" />
            Actualizar mi plan
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
