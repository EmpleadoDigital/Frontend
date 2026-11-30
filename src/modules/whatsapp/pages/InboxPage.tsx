import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { FeatureGate } from '@/modules/billing/components/FeatureGate';
import { ChatTimeline } from '@/modules/whatsapp/components/ChatTimeline';
import { ConversationList } from '@/modules/whatsapp/components/ConversationList';
import { ReplyComposer } from '@/modules/whatsapp/components/ReplyComposer';
import { conversationsApi } from '@/modules/whatsapp/services/conversations.api';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export function InboxPage() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const [escalatedOnly, setEscalatedOnly] = useState(
    searchParams.get('escalated') === 'true',
  );
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: ['conversations', escalatedOnly],
    queryFn: () => conversationsApi.list(escalatedOnly),
  });

  const messagesQuery = useQuery({
    queryKey: ['conversations', 'messages', selectedId],
    queryFn: () => conversationsApi.getMessages(selectedId!),
    enabled: Boolean(selectedId),
  });

  const replyMutation = useMutation({
    mutationFn: (payload: { text?: string; templateName?: string }) =>
      conversationsApi.reply(selectedId!, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const resumeMutation = useMutation({
    mutationFn: () => conversationsApi.resumeAi(selectedId!),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const activeConversation = messagesQuery.data?.conversation;

  return (
    <FeatureGate
      feature="whatsapp_automation"
      requiredPlanLabel="Plan Basico o Pro"
      title="Inbox WhatsApp en Tiempo Real"
      description="Centraliza chats reales de Meta WhatsApp Cloud API, filtra escalaciones humanas y responde manualmente desde la web."
    >
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2D31]">
            Inbox de Conversaciones WhatsApp
          </h1>
          <p className="mt-0.5 text-sm text-[#2B2D31]/65">
            Atiende escalaciones en vivo y reactiva al agente IA cuando concluya
            la conversacion.
          </p>
        </div>

        <Card className="overflow-hidden h-[calc(100vh-14rem)] min-h-[500px] grid md:grid-cols-[340px_1fr]">
          <div
            className={
              selectedId ? 'hidden md:block h-full overflow-hidden' : 'h-full overflow-hidden'
            }
          >
            <ConversationList
              conversations={listQuery.data ?? []}
              selectedId={selectedId}
              escalatedOnly={escalatedOnly}
              search={search}
              onSearchChange={setSearch}
              onToggleEscalated={setEscalatedOnly}
              onSelect={(id) => setSelectedId(id)}
            />
          </div>

          <div
            className={
              selectedId
                ? 'flex flex-col h-full min-h-0'
                : 'hidden md:flex flex-col items-center justify-center h-full bg-[#F6F7F9] p-8 text-center'
            }
          >
            {activeConversation ? (
              <>
                <div className="flex items-center justify-between border-b border-[#D9DADC] bg-white px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="md:hidden"
                      onClick={() => setSelectedId(null)}
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#2B2D31]">
                        {activeConversation.customer.fullName}
                      </p>
                      <p className="text-xs font-mono text-[#2B2D31]/60">
                        {activeConversation.customer.phone}
                      </p>
                    </div>
                  </div>
                </div>

                <ChatTimeline
                  conversation={activeConversation}
                  messages={messagesQuery.data?.messages ?? []}
                  resuming={resumeMutation.isPending}
                  onResumeAi={() => resumeMutation.mutate()}
                />

                <ReplyComposer
                  isWindow24hOpen={activeConversation.isWindow24hOpen}
                  sending={replyMutation.isPending}
                  onSend={async (payload) => {
                    await replyMutation.mutateAsync(payload);
                  }}
                />
              </>
            ) : (
              <div className="max-w-xs space-y-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2B2D31] text-[#FFC93C]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold text-[#2B2D31]">
                  Selecciona una conversacion
                </p>
                <p className="text-xs text-[#2B2D31]/65">
                  Elige un chat de la izquierda para ver su linea temporal y
                  responder en vivo.
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </FeatureGate>
  );
}
