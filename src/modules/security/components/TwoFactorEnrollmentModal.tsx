import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Download, ShieldCheck } from 'lucide-react';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import {
  securityApi,
  type TwoFactorSetupResponse,
} from '@/modules/security/services/security.api';
import { Button } from '@/shared/ui/Button';
import { Input, Label } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

interface TwoFactorEnrollmentModalProps {
  open: boolean;
  setupData: TwoFactorSetupResponse | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function TwoFactorEnrollmentModal({
  open,
  setupData,
  onClose,
  onSuccess,
}: TwoFactorEnrollmentModalProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);

  const handleVerifyEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await securityApi.enable2fa(code.trim());
      setBackupCodes(res.backupCodes);
      onSuccess();
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          'El codigo de 6 digitos no es valido. Verifica tu app autenticadora.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopySecret = async () => {
    if (!setupData?.secret) return;
    await navigator.clipboard.writeText(setupData.secret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const handleCopyCodes = async () => {
    if (!backupCodes) return;
    await navigator.clipboard.writeText(backupCodes.join('\n'));
    setCopiedCodes(true);
    setTimeout(() => setCopiedCodes(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!backupCodes) return;
    const blob = new Blob(
      [
        'Empleado Digital - Codigos de Respaldo 2FA (Un solo uso)\n',
        '========================================================\n\n',
        ...backupCodes.map((c, idx) => `${idx + 1}. ${c}\n`),
      ],
      { type: 'text/plain;charset=utf-8' },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'empleado-digital-backup-codes.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        backupCodes
          ? 'Guarda tus 8 codigos de respaldo'
          : 'Activar Autenticacion en 2 Pasos (2FA)'
      }
      description={
        backupCodes
          ? 'Cada codigo funciona una sola vez si pierdes acceso a tu celular.'
          : 'Escanea el codigo QR con Google Authenticator, Authy o 1Password.'
      }
    >
      {backupCodes ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4">
            {backupCodes.map((b) => (
              <div
                key={b}
                className="rounded-lg border border-[#D9DADC] bg-white px-3 py-2 text-center font-mono text-sm font-semibold text-[#2B2D31]"
              >
                {b}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyCodes}
              className="flex-1"
            >
              {copiedCodes ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copiedCodes ? 'Copiados' : 'Copiar todos'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownloadTxt}
              className="flex-1"
            >
              <Download className="h-4 w-4" />
              Descargar .txt
            </Button>
          </div>

          <Button className="w-full" onClick={onClose}>
            Ya guarde mis codigos
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {setupData && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-[#D9DADC] bg-[#F6F7F9] p-4">
              <div className="rounded-xl bg-white p-3 shadow-xs">
                <QRCodeSVG value={setupData.otpauthUrl} size={160} />
              </div>
              <div className="w-full space-y-1 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#2B2D31]/60">
                  Clave manual
                </p>
                <div className="flex items-center justify-center gap-2">
                  <code className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-semibold text-[#2B2D31] border border-[#D9DADC]">
                    {setupData.secret}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopySecret}
                  >
                    {copiedSecret ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleVerifyEnable} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="enable-2fa-code">
                Codigo de verificacion (6 digitos)
              </Label>
              <Input
                id="enable-2fa-code"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="text-center font-mono text-lg tracking-[0.25em]"
                required
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              <ShieldCheck className="h-4 w-4" />
              {loading ? 'Validando...' : 'Confirmar y activar 2FA'}
            </Button>
          </form>
        </div>
      )}
    </Modal>
  );
}
