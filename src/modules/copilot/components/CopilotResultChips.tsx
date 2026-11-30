import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  CalendarCheck2,
  CreditCard,
  Megaphone,
} from 'lucide-react';
import type { CopilotExecutionSummary } from '@/modules/copilot/types/copilot.types';
import { cn } from '@/shared/lib/utils';

type ResultTab = 'confirmations' | 'payments' | 'promotions' | 'summary';

const TABS: Array<{ id: ResultTab; label: string; icon: typeof CalendarCheck2 }> = [
  { id: 'confirmations', label: 'Confirmaciones', icon: CalendarCheck2 },
  { id: 'payments', label: 'Pagos', icon: CreditCard },
  { id: 'promotions', label: 'Promocion', icon: Megaphone },
  { id: 'summary', label: 'Reporte', icon: BarChart3 },
];

export function CopilotResultChips({
  results,
}: {
  results: CopilotExecutionSummary;
}) {
  const [activeTab, setActiveTab] = useState<ResultTab>('confirmations');

  return (
    <div className="rounded-xl border border-[#D9DADC] bg-[#2B2D31] p-3.5 text-white space-y-3">
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                isActive
                  ? 'bg-[#FFC93C] text-[#2B2D31] shadow-xs'
                  : 'bg-[#D9DADC]/20 text-[#D9DADC] hover:bg-[#D9DADC]/30',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-lg bg-white/8 px-3.5 py-2.5 text-xs text-[#D9DADC] flex flex-wrap items-center justify-between gap-2">
        {activeTab === 'confirmations' && (
          <span>
            Confirmaciones enviadas:{' '}
            <strong className="text-[#FFC93C]">
              {results.confirmations.sent}
            </strong>{' '}
            de {results.confirmations.total} ({results.confirmations.failed}{' '}
            fallidas)
          </span>
        )}
        {activeTab === 'payments' && (
          <span>
            Recordatorios de cobro enviados:{' '}
            <strong className="text-[#FFC93C]">{results.payments.sent}</strong>{' '}
            de {results.payments.total} ({results.payments.failed} fallidos)
          </span>
        )}
        {activeTab === 'promotions' && (
          <span>
            Campanas creadas:{' '}
            <strong className="text-[#FFC93C]">
              {results.promotions.campaignsCreated}
            </strong>{' '}
            · Mensajes enviados:{' '}
            <strong className="text-[#FFC93C]">
              {results.promotions.recipientsSent}
            </strong>
          </span>
        )}
        {activeTab === 'summary' && (
          <span>
            Acciones ejecutadas:{' '}
            <strong className="text-[#FFC93C]">
              {results.summary.totalSelected}
            </strong>{' '}
            / {results.summary.totalAvailable} · Estado:{' '}
            {results.summary.status}
          </span>
        )}

        <Link
          to="/reports"
          className="inline-flex items-center gap-1 font-semibold text-[#FFC93C] hover:underline"
        >
          Ver reporte completo
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
