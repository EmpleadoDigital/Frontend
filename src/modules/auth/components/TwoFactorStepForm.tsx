import { useState } from 'react';
import { ShieldCheck, KeyRound, ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { Input, Label } from '@/shared/ui/Input';

interface TwoFactorStepFormProps {
  loading: boolean;
  error: string | null;
  onVerify: (payload: { code?: string; backupCode?: string }) => Promise<void>;
  onBack: () => void;
}

export function TwoFactorStepForm({
  loading,
  error,
  onVerify,
  onBack,
}: TwoFactorStepFormProps) {
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [code, setCode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;

    if (useBackupCode) {
      await onVerify({ backupCode: trimmed });
    } else {
      await onVerify({ code: trimmed });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B2D31] text-[#FFC93C]">
          {useBackupCode ? (
            <KeyRound className="h-5 w-5" />
          ) : (
            <ShieldCheck className="h-5 w-5" />
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-[#2B2D31]">
            Verificacion en 2 pasos (2FA)
          </p>
          <p className="text-xs text-[#2B2D31]/70">
            {useBackupCode
              ? 'Ingresa uno de tus 8 codigos de respaldo de un solo uso.'
              : 'Ingresa el codigo de 6 digitos de tu app autenticadora.'}
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="twofa-input">
          {useBackupCode ? 'Codigo de respaldo' : 'Codigo TOTP (6 digitos)'}
        </Label>
        <Input
          id="twofa-input"
          type="text"
          inputMode={useBackupCode ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          maxLength={useBackupCode ? 20 : 6}
          placeholder={useBackupCode ? 'XXXX-XXXX' : '123456'}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="text-center text-lg font-mono tracking-[0.25em]"
          required
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? 'Verificando...' : 'Verificar y entrar'}
      </Button>

      <div className="flex items-center justify-between pt-1 text-xs">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 font-medium text-[#2B2D31]/70 hover:text-[#2B2D31] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al login
        </button>

        <button
          type="button"
          onClick={() => {
            setUseBackupCode((prev) => !prev);
            setCode('');
          }}
          className="font-semibold text-[#2B2D31] underline decoration-[#FFC93C] decoration-2 underline-offset-4 hover:text-[#2B2D31]/80 cursor-pointer"
        >
          {useBackupCode
            ? 'Usar app autenticadora'
            : 'Usar codigo de respaldo'}
        </button>
      </div>
    </form>
  );
}
