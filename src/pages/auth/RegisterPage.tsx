import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Stethoscope, Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'doctor' ? 'doctor' : 'patient';
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: initialRole as 'patient' | 'doctor',
    // Doctor-specific
    specialty: '',
    minsaCode: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateForm = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!form.fullName || !form.email || !form.password) {
      setError('Completá todos los campos obligatorios');
      return;
    }
    if (!form.email.includes('@')) {
      setError('Ingresá un correo electrónico válido');
      return;
    }
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      await register({
        email: form.email,
        full_name: form.fullName,
        password: form.password,
        role: form.role,
        phone: form.phone || undefined,
      });

      // Redirect based on role
      const redirect = form.role === 'doctor' ? '/app/doctor' : '/app/paciente';
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)]">
              <Stethoscope className="h-5 w-5 text-white" />
            </div>
            <span className="font-heading text-2xl font-bold text-[var(--color-text)]">
              Consulta<span className="text-[var(--color-primary)]">OS</span>
            </span>
          </Link>
        </div>

        <Card className="border-[var(--color-border)]">
          <CardContent className="p-8">
            <h1 className="font-heading text-2xl font-bold text-center mb-1">Crear cuenta</h1>
            <p className="text-sm text-[var(--color-text-secondary)] text-center mb-6">
              Uní tu consulta o buscá tu médico ideal
            </p>

            {/* Role selector */}
            <div className="flex gap-2 mb-6">
              <button
                type="button"
                onClick={() => updateForm('role', 'patient')}
                className={`flex-1 flex items-center justify-center gap-2 rounded-xl border-2 py-3 px-4 text-sm font-medium transition-all ${
                  form.role === 'patient'
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5 text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-gray-300'
                }`}
              >
                <User className="h-4 w-4" />
                Paciente
              </button>
              <button
                type="button"
                onClick={() => updateForm('role', 'doctor')}
                className={`flex-1 flex items-center justify-center gap-2 rounded-xl border-2 py-3 px-4 text-sm font-medium transition-all ${
                  form.role === 'doctor'
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5 text-[var(--color-primary)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-gray-300'
                }`}
              >
                <Stethoscope className="h-4 w-4" />
                Médico
              </button>
            </div>

            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 border border-red-200">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="fullName">Nombre completo *</Label>
                <div className="relative mt-1.5">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Juan Pérez"
                    className="pl-10"
                    value={form.fullName}
                    onChange={e => updateForm('fullName', e.target.value)}
                    autoComplete="name"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">Correo electrónico *</Label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu@email.com"
                    className="pl-10"
                    value={form.email}
                    onChange={e => updateForm('email', e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="phone">Teléfono</Label>
                <div className="relative mt-1.5">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="8800-1234"
                    className="pl-10"
                    value={form.phone}
                    onChange={e => updateForm('phone', e.target.value)}
                    autoComplete="tel"
                  />
                </div>
              </div>

              {/* Doctor-specific fields */}
              {form.role === 'doctor' && (
                <>
                  <div>
                    <Label htmlFor="specialty">Especialidad principal *</Label>
                    <Input
                      id="specialty"
                      type="text"
                      placeholder="Pediatría, Cardiología, etc."
                      className="mt-1.5"
                      value={form.specialty}
                      onChange={e => updateForm('specialty', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="minsaCode">Código MINSA</Label>
                    <Input
                      id="minsaCode"
                      type="text"
                      placeholder="MINSA-2020-1234"
                      className="mt-1.5"
                      value={form.minsaCode}
                      onChange={e => updateForm('minsaCode', e.target.value)}
                    />
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="password">Contraseña *</Label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Mínimo 8 caracteres"
                    className="pl-10 pr-10"
                    value={form.password}
                    onChange={e => updateForm('password', e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="confirmPassword">Confirmar contraseña *</Label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Repetí tu contraseña"
                    className="pl-10"
                    value={form.confirmPassword}
                    onChange={e => updateForm('confirmPassword', e.target.value)}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl h-12 text-base"
                disabled={loading}
              >
                {loading ? 'Creando cuenta...' : 'Crear cuenta'}
              </Button>
            </form>

            <p className="mt-4 text-center text-xs text-[var(--color-text-muted)]">
              Al crear tu cuenta aceptás nuestros{' '}
              <Link to="/terminos" className="text-[var(--color-primary)] hover:underline">Términos de uso</Link>{' '}
              y{' '}
              <Link to="/privacidad" className="text-[var(--color-primary)] hover:underline">Política de privacidad</Link>.
            </p>

            <div className="mt-6 text-center">
              <p className="text-sm text-[var(--color-text-secondary)]">
                ¿Ya tenés cuenta?{' '}
                <Link to="/login" className="font-medium text-[var(--color-primary)] hover:underline">
                  Iniciar sesión
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-[var(--color-text-muted)]">
          <Link to="/" className="hover:text-[var(--color-primary)]">← Volver al inicio</Link>
        </p>
      </div>
    </div>
  );
}
