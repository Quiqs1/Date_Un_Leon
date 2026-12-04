import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { selectSignIn, useSession } from '../../stores/session';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/Field';
import { AuthLayout } from './AuthLayout';

export default function LoginPage() {
  const signIn = useSession(selectSignIn);
  const navigate = useNavigate();
  const location = useLocation();
  const [identificador, setIdentificador] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  
  const state: unknown = location.state;
  const from =
    typeof state === 'object' && state !== null && 'from' in state && typeof state.from === 'string'
      ? state.from
      : '/';

  const login = useMutation({
    mutationFn: () => api.login(identificador.trim().toLowerCase(), password),
    onSuccess: (session) => {
      signIn(session);
      navigate(from, { replace: true });
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const id = identificador.trim().toLowerCase();
    if (!id || !password) {
      setFormError('Ingresa tu correo o usuario y tu contraseña.');
      return;
    }
    if (id.includes('@') && !id.endsWith('@anahuac.mx')) {
      setFormError('Si usas correo, debe ser institucional (@anahuac.mx).');
      return;
    }
    login.mutate();
  }

  const error = formError ?? (login.error instanceof Error ? login.error.message : null);

  return (
    <AuthLayout title="Bienvenido de vuelta" subtitle="Inicia sesión para seguir conectando.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <TextField
          label="Correo institucional o usuario"
          name="identificador"
          autoComplete="username"
          placeholder="tu.nombre@anahuac.mx"
          value={identificador}
          onChange={(e) => setIdentificador(e.target.value)}
          autoFocus
        />
        <TextField
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" className="w-full" loading={login.isPending}>
          Iniciar sesión
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="font-semibold text-brand-dark underline-offset-4 hover:underline">
          Regístrate
        </Link>
      </p>
    </AuthLayout>
  );
}
