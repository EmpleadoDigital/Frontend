import { cn } from '@/shared/lib/utils';

interface QuotaProgressBarProps {
  label: string;
  currentUsage: number;
  limit: number | null;
}

export function QuotaProgressBar({
  label,
  currentUsage,
  limit,
}: QuotaProgressBarProps) {
  const percentage =
    limit && limit > 0 ? Math.min(100, Math.round((currentUsage / limit) * 100)) : 0;
  const isNearLimit = limit !== null && limit > 0 && percentage >= 80;
  const isExceeded = limit !== null && currentUsage >= limit;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[#2B2D31]">{label}</span>
        <span className="font-mono text-[#2B2D31]/75">
          {currentUsage} / {limit === null ? 'Ilimitado' : limit}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#D9DADC]/70">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300',
            isExceeded
              ? 'bg-red-500'
              : isNearLimit
                ? 'bg-[#FFC93C]'
                : 'bg-[#2B2D31]',
          )}
          style={{ width: limit === null ? '25%' : `${percentage}%` }}
        />
      </div>
    </div>
  );
}
