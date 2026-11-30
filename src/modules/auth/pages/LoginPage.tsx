import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { TwoFactorStepForm } from '@/modules/auth/components/TwoFactorStepForm';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { authApi } from '@/modules/auth/services/auth.api';
import { Button } from '@/shared/ui/Button';
import { Input, Label } from '@/shared/ui/Input';

export function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectAfterAuth = (user: NonNullable<ReturnType<typeof useAuthStore.getState>['user']>) => {
    if (user.role === 'OWNER' && !user.twoFactorEnabled) {
      navigate('/settings/security', { replace: true });
      return;
    }
    navigate('/copilot', { replace: true });
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.login({ email: email.trim(), password });
      if (
        (res.status === '2fa_pending' || res.requiresTwoFactor) &&
        res.tempToken
      ) {
        setTempToken(res.tempToken);
        return;
      }
      if (res.accessToken && res.refreshToken && res.user) {
        setSession(res.user, {
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
        });
        redirectAfterAuth(res.user);
      }
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          'No se pudo iniciar sesion. Verifica tus credenciales.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTwoFactorVerify = async (payload: {
    code?: string;
    backupCode?: string;
  }) => {
    if (!tempToken) return;
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.verifyTwoFactor({
        tempToken,
        ...payload,
      });
      setSession(res.user, {
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      redirectAfterAuth(res.user);
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          'Codigo invalido o expirado. Intenta nuevamente.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#F6F7F9]">
      <div className="hidden lg:flex flex-col justify-between bg-[#2B2D31] p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFC93C] text-[#2B2D31] font-extrabold text-lg">
            ED
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">Empleado Digital</p>
            <p className="text-xs text-[#D9DADC]/70">
              Operacion inteligente para negocios locales
            </p>
          </div>
        </div>

        <div className="space-y-6 max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFC93C]/30 bg-[#FFC93C]/10 px-3 py-1 text-xs font-semibold text-[#FFC93C]">
            <Sparkles className="h-3.5 w-3.5" />
            Copiloto Gemini + Meta WhatsApp Cloud
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Automatiza confirmaciones, cobros y agenda en{' '}
            <span className="text-[#FFC93C]">1 clic</span>.
          </h1>
          <p className="text-sm leading-relaxed text-[#D9DADC]/80">
            Revisa cada borrador antes de enviarlo, atiende escalaciones en vivo
            desde tu inbox y protege tu cuenta con autenticacion 2FA local.
          </p>
        </div>

        <p className="text-xs text-[#D9DADC]/50">
          Seguridad local Argon2id + AES-256-GCM + TOTP 2FA
        </p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md rounded-2xl border border-[#D9DADC] bg-white p-7 sm:p-8 shadow-sm">
          <div className="mb-6 lg:hidden flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2B2D31] text-[#FFC93C] font-extrabold">
              ED
            </div>
            <span className="text-base font-bold text-[#2B2D31]">
              Empleado Digital
            </span>
          </div>

          <h2 className="text-2xl font-bold text-[#2B2D31]">
            {tempToken ? 'Confirma tu identidad' : 'Iniciar sesion'}
          </h2>
          <p className="mt-1 text-sm text-[#2B2D31]/65">
            {tempToken
              ? 'Completa el segundo factor para acceder a tu negocio.'
              : 'Ingresa con tu correo y contrasena registrados.'}
          </p>

          <div className="mt-6">
            {tempToken ? (
              <TwoFactorStepForm
                loading={loading}
                error={error}
                onVerify={handleTwoFactorVerify}
                onBack={() => {
                  setTempToken(null);
                  setError(null);
                }}
              />
            ) : (
              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Correo electronico</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#2B2D31]/45" />
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="dueno@negocio.mx"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Contrasena</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#2B2D31]/45" />
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={loading}
                >
                  {loading ? 'Ingresando...' : 'Continuar'}
                </Button>
              </form>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-[#2B2D31]/70">
            Aun no tienes cuenta?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#2B2D31] underline decoration-[#FFC93C] decoration-2 underline-offset-4"
            >
              Registra tu negocio
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
