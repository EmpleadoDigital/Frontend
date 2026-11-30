import { Bot, MapPin } from 'lucide-react';
import type {
  ConversationItem,
  ConversationMessage,
} from '@/modules/whatsapp/services/conversations.api';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';

interface ChatTimelineProps {
  conversation: ConversationItem;
  messages: ConversationMessage[];
  resuming: boolean;
  onResumeAi: () => void;
}

const DELIVERY_LABELS: Record<ConversationMessage['deliveryStatus'], string> = {
  SENT: 'Enviado',
  DELIVERED: 'Entregado',
  READ: 'Leido',
  FAILED: 'Error',
};

export function ChatTimeline({
  conversation,
  messages,
  resuming,
  onResumeAi,
}: ChatTimelineProps) {
  return (
    <div className="flex-1 flex flex-col min-h-0">
      {conversation.automationPaused && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#FFC93C] bg-[#FFC93C]/20 px-4 py-3">
          <div>
            <p className="text-xs font-bold text-[#2B2D31]">
              Automatizacion pausada (Atencion humana activa)
            </p>
            <p className="text-[11px] text-[#2B2D31]/80">
              {conversation.escalationReason ||
                'Conversacion escalada al dueno.'}
            </p>
          </div>
          <Button size="sm" onClick={onResumeAi} disabled={resuming}>
            <Bot className="h-3.5 w-3.5" />
            {resuming ? 'Reactivando...' : 'Reactivar Agente'}
          </Button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6F7F9]">
        {messages.map((msg) => {
          const isOutbound = msg.direction === 'OUTBOUND';
          return (
            <div
              key={msg.id}
              className={cn(
                'flex flex-col max-w-[82%]',
                isOutbound ? 'ml-auto items-end' : 'mr-auto items-start',
              )}
            >
              <div
                className={cn(
                  'rounded-2xl px-4 py-2.5 text-sm shadow-xs',
                  isOutbound
                    ? 'bg-[#2B2D31] text-white rounded-br-sm'
                    : 'bg-white text-[#2B2D31] border border-[#D9DADC] rounded-bl-sm',
                )}
              >
                {msg.messageType === 'LOCATION' && (
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#FFC93C]">
                    <MapPin className="h-3.5 w-3.5" />
                    Pin de ubicacion Google Maps
                  </div>
                )}
                <p className="whitespace-pre-wrap break-words">{msg.body}</p>
              </div>
              <div className="mt-1 flex items-center gap-2 text-[10px] text-[#2B2D31]/60">
                <span>
                  {new Date(msg.createdAt).toLocaleTimeString('es-MX', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                {isOutbound && (
                  <Badge
                    variant={
                      msg.deliveryStatus === 'FAILED'
                        ? 'danger'
                        : msg.deliveryStatus === 'READ'
                          ? 'brand'
                          : 'outline'
                    }
                    className="px-1.5 py-0 text-[10px]"
                  >
                    {DELIVERY_LABELS[msg.deliveryStatus]}
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
