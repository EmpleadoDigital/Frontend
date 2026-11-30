import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Lock, Mail, User } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { extractApiErrorMessage } from '@/modules/auth/hooks/useAuth';
import { authApi } from '@/modules/auth/services/auth.api';
import { Button } from '@/shared/ui/Button';
import { Input, Label } from '@/shared/ui/Input';

export function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.register({
        fullName: fullName.trim(),
        businessName: businessName.trim(),
        email: email.trim(),
        password,
      });
      if (res.accessToken && res.refreshToken && res.user) {
        setSession(res.user, {
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
        });
        navigate('/settings/security', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          'No se pudo completar el registro. Revisa los datos.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9] p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#D9DADC] bg-white p-7 sm:p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2B2D31] text-[#FFC93C] font-extrabold">
            ED
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#2B2D31]">
              Crear cuenta de negocio
            </h1>
            <p className="text-xs text-[#2B2D31]/65">
              Comienza con Plan Gratis y configura tu 2FA
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reg-name">Tu nombre completo</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#2B2D31]/45" />
              <Input
                id="reg-name"
                placeholder="Laura Mendoza"
                className="pl-10"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-biz">Nombre del negocio</Label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#2B2D31]/45" />
              <Input
                id="reg-biz"
                placeholder="Estudio Aura"
                className="pl-10"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-email">Correo electronico</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#2B2D31]/45" />
              <Input
                id="reg-email"
                type="email"
                placeholder="laura@estudioaura.mx"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-pass">Contrasena (min. 8 caracteres)</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#2B2D31]/45" />
              <Input
                id="reg-pass"
                type="password"
                minLength={8}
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

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? 'Creando cuenta...' : 'Registrar negocio'}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-[#2B2D31]/70">
          Ya tienes una cuenta?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#2B2D31] underline decoration-[#FFC93C] decoration-2 underline-offset-4"
          >
            Iniciar sesion
          </Link>
        </p>
      </div>
    </div>
  );
}
