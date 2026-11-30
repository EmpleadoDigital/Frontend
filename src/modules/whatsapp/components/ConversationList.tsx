import { AlertTriangle, Clock, Search } from 'lucide-react';
import type { ConversationItem } from '@/modules/whatsapp/services/conversations.api';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/Badge';
import { Input } from '@/shared/ui/Input';

interface ConversationListProps {
  conversations: ConversationItem[];
  selectedId: string | null;
  escalatedOnly: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onToggleEscalated: (value: boolean) => void;
  onSelect: (id: string) => void;
}

export function ConversationList({
  conversations,
  selectedId,
  escalatedOnly,
  search,
  onSearchChange,
  onToggleEscalated,
  onSelect,
}: ConversationListProps) {
  const filtered = conversations.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.customer.fullName.toLowerCase().includes(q) ||
      c.customer.phone.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex h-full flex-col border-r border-[#D9DADC] bg-white">
      <div className="space-y-3 border-b border-[#D9DADC] p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#2B2D31]/45" />
          <Input
            placeholder="Buscar cliente o telefono..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        <button
          type="button"
          onClick={() => onToggleEscalated(!escalatedOnly)}
          className={cn(
            'flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer',
            escalatedOnly
              ? 'border-[#FFC93C] bg-[#FFC93C]/20 text-[#2B2D31]'
              : 'border-[#D9DADC] bg-[#F6F7F9] text-[#2B2D31]/75 hover:text-[#2B2D31]',
          )}
        >
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Requieren atencion humana
          </span>
          <span>{escalatedOnly ? 'Activo' : 'Todos'}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#D9DADC]/60">
        {filtered.length === 0 ? (
          <p className="p-6 text-center text-xs text-[#2B2D31]/60">
            No hay conversaciones para mostrar.
          </p>
        ) : (
          filtered.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => onSelect(conv.id)}
              className={cn(
                'w-full text-left p-4 transition-colors cursor-pointer',
                selectedId === conv.id
                  ? 'bg-[#2B2D31] text-white'
                  : 'hover:bg-[#F6F7F9] text-[#2B2D31]',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">
                    {conv.customer.fullName}
                  </p>
                  <p
                    className={cn(
                      'text-[11px] font-mono',
                      selectedId === conv.id
                        ? 'text-[#D9DADC]/80'
                        : 'text-[#2B2D31]/60',
                    )}
                  >
                    {conv.customer.phone}
                  </p>
                </div>
                {conv.unreadCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFC93C] px-1.5 text-[11px] font-bold text-[#2B2D31]">
                    {conv.unreadCount}
                  </span>
                )}
              </div>

              <p
                className={cn(
                  'mt-1.5 truncate text-xs',
                  selectedId === conv.id
                    ? 'text-[#D9DADC]'
                    : 'text-[#2B2D31]/75',
                )}
              >
                {conv.lastMessage?.body || 'Sin mensajes'}
              </p>

              <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                {conv.automationPaused && (
                  <Badge variant="danger">Escalada</Badge>
                )}
                <Badge
                  variant={conv.isWindow24hOpen ? 'success' : 'outline'}
                  className={
                    selectedId === conv.id && !conv.isWindow24hOpen
                      ? 'bg-white/10 text-white border-white/20'
                      : undefined
                  }
                >
                  <Clock className="h-2.5 w-2.5" />
                  {conv.isWindow24hOpen ? '24h abierta' : '24h cerrada'}
                </Badge>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
