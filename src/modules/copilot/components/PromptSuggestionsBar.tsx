const SUGGESTIONS = [
  'Confirma las citas de manana con pin de ubicacion',
  'Revisa adeudos pendientes y prepara recordatorios',
  'Detecta huecos libres de esta semana y sugiere una promo',
];

interface PromptSuggestionsBarProps {
  onSelect: (prompt: string) => void;
}

export function PromptSuggestionsBar({ onSelect }: PromptSuggestionsBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {SUGGESTIONS.map((text) => (
        <button
          key={text}
          type="button"
          onClick={() => onSelect(text)}
          className="rounded-full border border-[#D9DADC] bg-[#D9DADC]/35 px-3 py-1.5 text-xs font-medium text-[#2B2D31] hover:border-[#2B2D31] hover:bg-[#FFC93C]/25 transition-colors cursor-pointer"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
