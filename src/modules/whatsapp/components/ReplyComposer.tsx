import { useState } from 'react';
import { AlertCircle, Send } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';

interface ReplyComposerProps {
  isWindow24hOpen: boolean;
  sending: boolean;
  onSend: (payload: { text?: string; templateName?: string }) => Promise<void>;
}

export function ReplyComposer({
  isWindow24hOpen,
  sending,
  onSend,
}: ReplyComposerProps) {
  const [text, setText] = useState('');
  const [templateName, setTemplateName] = useState('confirmacion_cita');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isWindow24hOpen) {
      if (!text.trim()) return;
      await onSend({ text: text.trim() });
      setText('');
    } else {
      if (!templateName.trim()) return;
      await onSend({ templateName: templateName.trim() });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-[#D9DADC] bg-white p-3.5 space-y-2.5"
    >
      {!isWindow24hOpen && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Ventana de 24h cerrada. Meta exige enviar una plantilla oficial aprobada.
          </span>
        </div>
      )}

      <div className="flex items-center gap-2">
        {isWindow24hOpen ? (
          <Input
            placeholder="Escribe una respuesta manual por WhatsApp..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={sending}
          />
        ) : (
          <Input
            placeholder="Nombre de plantilla oficial (ej. confirmacion_cita)"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            disabled={sending}
          />
        )}
        <Button type="submit" disabled={sending}>
          <Send className="h-4 w-4" />
          {isWindow24hOpen ? 'Enviar' : 'Enviar plantilla'}
        </Button>
      </div>
    </form>
  );
}
