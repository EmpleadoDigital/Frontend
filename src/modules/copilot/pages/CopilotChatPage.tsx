import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Send, Sparkles } from 'lucide-react';
import { FeatureGate } from '@/modules/billing/components/FeatureGate';
import { usePlanAccess } from '@/modules/billing/hooks/usePlanAccess';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { PromptSuggestionsBar } from '@/modules/copilot/components/PromptSuggestionsBar';
import { SessionSidebar } from '@/modules/copilot/components/SessionSidebar';
import { copilotApi } from '@/modules/copilot/services/copilot.api';
import type {
  CopilotActionPlan,
  CopilotExecutionSummary,
} from '@/modules/copilot/types/copilot.types';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

export function CopilotChatPage({
  renderPlanCard,
}: {
  renderPlanCard?: (
    plan: CopilotActionPlan,
    executionResult?: CopilotExecutionSummary,
    onExecuted?: (planId: string, result: CopilotExecutionSummary) => void,
  ) => React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const { usage } = usePlanAccess();

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [executionResults, setExecutionResults] = useState<
    Record<string, CopilotExecutionSummary>
  >({});

  const sessionsQuery = useQuery({
    queryKey: ['copilot', 'sessions'],
    queryFn: copilotApi.listSessions,
  });

  const detailQuery = useQuery({
    queryKey: ['copilot', 'session', selectedSessionId],
    queryFn: () => copilotApi.getSession(selectedSessionId!),
    enabled: Boolean(selectedSessionId),
  });

  const chatMutation = useMutation({
    mutationFn: (text: string) =>
      copilotApi.chat({
        prompt: text,
        sessionId: selectedSessionId ?? undefined,
      }),
    onSuccess: (res) => {
      setError(null);
      setPrompt('');
      setSelectedSessionId(res.sessionId);
      void queryClient.invalidateQueries({ queryKey: ['copilot'] });
      void queryClient.invalidateQueries({ queryKey: ['plans-usage'] });
    },
    onError: (err) => {
      setError(
        extractApiErrorMessage(
          err,
          'No se pudo procesar tu orden con Google Gemini.',
        ),
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || chatMutation.isPending) return;
    chatMutation.mutate(prompt.trim());
  };

  const plansById = new Map(
    (detailQuery.data?.plans ?? []).map((p) => [p.id, p]),
  );

  return (
    <FeatureGate
      feature="copilot_basic"
      requiredPlanLabel="Plan Basico o Pro"
      title="Copiloto Operativo Google Gemini"
      description="Delega en segundos confirmaciones con pin de Google Maps, cobranza y promociones con aprobacion en 1 clic."
    >
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-[#2B2D31]">
              Copiloto Gemini
            </h1>
            <p className="mt-0.5 text-sm text-[#2B2D31]/65">
              Escribe lo que necesitas; Gemini consulta tus datos reales y arma
              un borrador editable antes de enviar nada.
            </p>
          </div>
          <Badge variant="dark" className="self-start sm:self-auto">
            <Sparkles className="h-3.5 w-3.5 text-[#FFC93C]" />
            Function Calling Real
          </Badge>
        </div>

        <Card className="overflow-hidden h-[calc(100vh-14.5rem)] min-h-[520px] grid lg:grid-cols-[290px_1fr]">
          <div className="hidden lg:block h-full overflow-hidden">
            <SessionSidebar
              sessions={sessionsQuery.data ?? []}
              selectedSessionId={selectedSessionId}
              aiUsed={usage?.quotas.aiRequestsMonth.currentUsage ?? 0}
              aiLimit={usage?.quotas.aiRequestsMonth.limit ?? null}
              onNewSession={() => {
                setSelectedSessionId(null);
                setError(null);
              }}
              onSelectSession={(id) => {
                setSelectedSessionId(id);
                setError(null);
              }}
            />
          </div>

          <div className="flex flex-col h-full min-h-0 bg-[#F6F7F9]">
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {!selectedSessionId && !chatMutation.isPending && (
                <div className="mx-auto max-w-xl rounded-2xl border border-[#D9DADC] bg-white p-6 text-center space-y-4 mt-6">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2B2D31] text-[#FFC93C]">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#2B2D31]">
                      Que quieres operar hoy?
                    </h3>
                    <p className="mt-1 text-xs text-[#2B2D31]/70">
                      Prueba una orden compuesta. Nada se envia por WhatsApp
                      hasta que tu lo autorices en 1 clic.
                    </p>
                  </div>
                  <PromptSuggestionsBar
                    onSelect={(suggestion) => setPrompt(suggestion)}
                  />
                </div>
              )}

              {(detailQuery.data?.messagesJson ?? []).map((msg) => {
                const linkedPlan = msg.planId
                  ? plansById.get(msg.planId)
                  : undefined;
                return (
                  <div key={msg.id} className="space-y-3">
                    <div
                      className={
                        msg.role === 'user'
                          ? 'ml-auto max-w-xl rounded-2xl rounded-br-sm bg-white border border-[#D9DADC] px-4 py-3 text-sm text-[#2B2D31] shadow-xs'
                          : 'mr-auto max-w-2xl rounded-2xl rounded-bl-sm bg-[#2B2D31] px-4 py-3 text-sm text-white shadow-xs'
                      }
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>

                    {linkedPlan && renderPlanCard && (
                      <div className="max-w-3xl">
                        {renderPlanCard(
                          linkedPlan,
                          executionResults[linkedPlan.id],
                          (planId, result) =>
                            setExecutionResults((prev) => ({
                              ...prev,
                              [planId]: result,
                            })),
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {chatMutation.isPending && (
                <div className="flex items-center gap-3 rounded-2xl bg-[#2B2D31] px-4 py-3 text-sm text-white max-w-md">
                  <Loader2 className="h-4 w-4 animate-spin text-[#FFC93C]" />
                  <span>
                    Consultando citas, descuentos y preparando borrador en
                    Gemini...
                  </span>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="border-t border-[#D9DADC] bg-white p-3.5 sm:p-4 space-y-2.5"
            >
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Ej. Confirma las citas de manana con pin de ubicacion..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={chatMutation.isPending}
                />
                <Button
                  type="submit"
                  disabled={chatMutation.isPending || !prompt.trim()}
                >
                  <Send className="h-4 w-4" />
                  Enviar
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </FeatureGate>
  );
}
