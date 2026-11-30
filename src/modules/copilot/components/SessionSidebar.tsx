import { MessageSquarePlus, Sparkles } from 'lucide-react';
import { QuotaProgressBar } from '@/modules/billing/components/QuotaProgressBar';
import type { CopilotSessionSummary } from '@/modules/copilot/types/copilot.types';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/Button';

interface SessionSidebarProps {
  sessions: CopilotSessionSummary[];
  selectedSessionId: string | null;
  aiUsed: number;
  aiLimit: number | null;
  onNewSession: () => void;
  onSelectSession: (id: string) => void;
}

export function SessionSidebar({
  sessions,
  selectedSessionId,
  aiUsed,
  aiLimit,
  onNewSession,
  onSelectSession,
}: SessionSidebarProps) {
  return (
    <div className="flex h-full flex-col border-r border-[#D9DADC] bg-white">
      <div className="p-4 border-b border-[#D9DADC] space-y-3">
        <Button className="w-full" onClick={onNewSession}>
          <MessageSquarePlus className="h-4 w-4" />
          Nueva orden al Copiloto
        </Button>

        <div className="rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-3">
          <QuotaProgressBar
            label="Ordenes IA del mes"
            currentUsage={aiUsed}
            limit={aiLimit}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
        {sessions.length === 0 ? (
          <p className="p-4 text-center text-xs text-[#2B2D31]/60">
            Aun no tienes conversaciones con Gemini.
          </p>
        ) : (
          sessions.map((session) => (
            <button
              key={session.id}
              type="button"
              onClick={() => onSelectSession(session.id)}
              className={cn(
                'flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition-colors cursor-pointer',
                selectedSessionId === session.id
                  ? 'bg-[#2B2D31] text-white font-semibold'
                  : 'text-[#2B2D31] hover:bg-[#F6F7F9]',
              )}
            >
              <Sparkles
                className={cn(
                  'h-3.5 w-3.5 mt-0.5 shrink-0',
                  selectedSessionId === session.id
                    ? 'text-[#FFC93C]'
                    : 'text-[#2B2D31]/50',
                )}
              />
              <span className="line-clamp-2">{session.title}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
