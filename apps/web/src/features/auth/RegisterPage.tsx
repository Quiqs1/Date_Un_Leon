import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { api, type RegisterInput } from '../../lib/api';
import { CARRERAS, rules } from '../../lib/carreras';
import { selectSignIn, useSession } from '../../stores/session';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { SelectField, TextField } from '../../components/ui/Field';
import { AuthLayout } from './AuthLayout';

interface FormValues extends RegisterInput {
  confirmPassword: string;
}

type Errors = Partial<Record<keyof FormValues, string>>;

const empty: FormValues = {
  nombre: '',
  apellidos: '',
  username: '',
  correo: '',
  celular: '',
  carrera: '',
  password: '',
  confirmPassword: '',
};

function validate(v: FormValues): Errors {
  const e: Errors = {};
  if (!v.nombre.trim()) e.nombre = 'Escribe tu nombre.';
  else if (v.nombre.trim().length > rules.nombreMax) e.nombre = 'Máximo 45 caracteres.';
  if (!v.apellidos.trim()) e.apellidos = 'Escribe tus apellidos.';
  else if (v.apellidos.trim().length > rules.nombreMax) e.apellidos = 'Máximo 45 caracteres.';
  if (!rules.username.test(v.username.trim())) e.username = 'De 3 a 45 caracteres: letras, números, puntos o guiones bajos.';
  if (!rules.correo.test(v.correo.trim())) e.correo = 'Usa tu correo institucional @anahuac.mx.';
  if (!rules.celular.test(v.celular.trim())) e.celular = 'Entre 10 y 15 dígitos, sin espacios.';
  if (!v.carrera) e.carrera = 'Selecciona tu carrera.';
  if (v.password.length < rules.passwordMin || v.password.length > rules.passwordMax) {
    e.password = 'La contraseña debe tener entre 6 y 128 caracteres.';
  }
  if (v.confirmPassword !== v.password) e.confirmPassword = 'Las contraseñas no coinciden.';
  return e;
}

export default function RegisterPage() {
  const signIn = useSession(selectSignIn);
  const navigate = useNavigate();
  const [values, setValues] = useState<FormValues>(empty);
  const [errors, setErrors] = useState<Errors>({});

  const register = useMutation({
            mutationFn: (input: FormValues) =>
      api.register({
        nombre: input.nombre.trim(),
        apellidos: input.apellidos.trim(),
        username: input.username.trim().toLowerCase(),
        correo: input.correo.trim().toLowerCase(),
        celular: input.celular.trim(),
        carrera: input.carrera,
        password: input.password,
      }),
    onSuccess: (session) => {
      signIn(session);
      navigate('/', { replace: true });
    },
  });

  function update<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) register.mutate(values);
  }

  return (
    <AuthLayout title="Crea tu cuenta" subtitle="Únete a la manada en menos de un minuto.">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {register.error instanceof Error && <Alert>{register.error.message}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Nombre"
            autoComplete="given-name"
            value={values.nombre}
            onChange={(e) => update('nombre', e.target.value)}
            error={errors.nombre}
            maxLength={45}
          />
          <TextField
            label="Apellidos"
            autoComplete="family-name"
            value={values.apellidos}
            onChange={(e) => update('apellidos', e.target.value)}
            error={errors.apellidos}
            maxLength={45}
          />
        </div>
        <TextField
          label="Usuario"
          autoComplete="username"
          placeholder="leon.ana"
          value={values.username}
          onChange={(e) => update('username', e.target.value)}
          error={errors.username}
          maxLength={45}
        />
        <TextField
          label="Correo institucional"
          type="email"
          autoComplete="email"
          placeholder="tu.nombre@anahuac.mx"
          value={values.correo}
          onChange={(e) => update('correo', e.target.value)}
          error={errors.correo}
        />
        <TextField
          label="Celular"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="5512345678"
          value={values.celular}
          onChange={(e) => update('celular', e.target.value.replace(/\D/g, ''))}
          error={errors.celular}
          maxLength={15}
        />
        <SelectField
          label="Carrera"
          options={CARRERAS}
          placeholder="Selecciona tu carrera"
          value={values.carrera}
          onChange={(e) => update('carrera', e.target.value)}
          error={errors.carrera}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Contraseña"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => update('password', e.target.value)}
            error={errors.password}
            hint="Mínimo 6 caracteres."
          />
          <TextField
            label="Confirmar contraseña"
            type="password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            error={errors.confirmPassword}
          />
        </div>
        <Button type="submit" className="mt-2 w-full" loading={register.isPending}>
          Crear cuenta
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-semibold text-brand-dark underline-offset-4 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </AuthLayout>
  );
}
