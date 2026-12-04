import { useState, type FormEvent } from 'react';
import type { UpdateProfileInput, UserProfile } from '../../lib/api';
import { BUSCO_OPCIONES, CARRERAS, rules } from '../../lib/carreras';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { SelectField, TextField } from '../../components/ui/Field';
import { Avatar } from '../../components/ui/Avatar';
import { useProfile, useUpdateProfile } from './useProfile';

type EditableField = 'nombre' | 'apellidos' | 'username' | 'celular' | 'carrera';
type FormValues = Record<EditableField, string>;
type Errors = Partial<Record<EditableField, string>>;

function toForm(user: UserProfile): FormValues {
  return {
    nombre: user.nombre,
    apellidos: user.apellidos,
    username: user.username,
    celular: user.celular ?? '',
    carrera: user.carrera?.nombre ?? '',
  };
}

function validate(v: FormValues): Errors {
  const e: Errors = {};
  if (!v.nombre.trim() || v.nombre.trim().length > rules.nombreMax) e.nombre = 'Entre 1 y 45 caracteres.';
  if (!v.apellidos.trim() || v.apellidos.trim().length > rules.nombreMax) e.apellidos = 'Entre 1 y 45 caracteres.';
  if (!rules.username.test(v.username.trim())) e.username = 'De 3 a 45 caracteres: letras, números, puntos o guiones bajos.';
  if (!rules.celular.test(v.celular.trim())) e.celular = 'Entre 10 y 15 dígitos.';
  if (!v.carrera) e.carrera = 'Selecciona tu carrera.';
  return e;
}

/** Solo enviamos los campos que cambiaron (la API acepta PATCH parcial). */
function diff(user: UserProfile, v: FormValues): UpdateProfileInput {
  const original = toForm(user);
  const changes: UpdateProfileInput = {};
  (Object.keys(v) as EditableField[]).forEach((key) => {
    const value = key === 'username' ? v[key].trim().toLowerCase() : v[key].trim();
    if (value !== original[key]) changes[key] = value;
  });
  return changes;
}

const dateFormatter = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' });

export default function ProfilePage() {
  const profile = useProfile();
  const update = useUpdateProfile();
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<FormValues | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState(false);
  const [busco, setBusco] = useState<string[]>([]);

  if (profile.isPending) {
    return (
      <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Cargando perfil">
        <div className="h-40 rounded-2xl bg-line" />
        <div className="h-64 rounded-2xl bg-line" />
      </div>
    );
  }

  if (profile.isError || !profile.data) {
    return (
      <div className="space-y-4">
        <Alert>{profile.error instanceof Error ? profile.error.message : 'No se pudo cargar tu perfil.'}</Alert>
        <Button variant="secondary" onClick={() => void profile.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const user = profile.data;

  function startEditing() {
    setValues(toForm(user));
    setBusco(user.busco ?? []);
    setErrors({});
    setSaved(false);
    update.reset();
    setEditing(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values) return;
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const changes = diff(user, values);
    if ([...busco].sort().join('|') !== [...(user.busco ?? [])].sort().join('|')) changes.busco = busco;
    if (Object.keys(changes).length === 0) {
      setEditing(false);
      return;
    }
    update.mutate(changes, {
      onSuccess: () => {
        setEditing(false);
        setSaved(true);
      },
    });
  }

  function set(field: EditableField, value: string) {
    setValues((prev) => (prev ? { ...prev, [field]: value } : prev));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  const createdAt = new Date(user.createdAt);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="h-24 bg-gradient-to-r from-brand to-brand-dark sm:h-32" aria-hidden="true" />
        <div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div className="-mt-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
            <Avatar nombre={user.nombre} apellidos={user.apellidos} size="lg" className="ring-4 ring-surface" />
            <div>
              <h1 className="text-2xl font-bold text-ink">
                {user.nombre} {user.apellidos}
              </h1>
              <p className="text-muted">@{user.username}</p>
            </div>
          </div>
          {!editing && (
            <Button variant="secondary" onClick={startEditing}>
              Editar perfil
            </Button>
          )}
        </div>
      </section>

      {saved && <Alert tone="success">Tu perfil se actualizó correctamente.</Alert>}

      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-8" aria-labelledby="datos-title">
        <h2 id="datos-title" className="mb-6 text-lg font-semibold text-ink">
          {editing ? 'Editar información' : 'Información'}
        </h2>

        {editing && values ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {update.error instanceof Error && <Alert>{update.error.message}</Alert>}
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Nombre" value={values.nombre} onChange={(e) => set('nombre', e.target.value)} error={errors.nombre} maxLength={45} />
              <TextField label="Apellidos" value={values.apellidos} onChange={(e) => set('apellidos', e.target.value)} error={errors.apellidos} maxLength={45} />
              <TextField label="Usuario" value={values.username} onChange={(e) => set('username', e.target.value)} error={errors.username} maxLength={45} />
              <TextField
                label="Celular"
                type="tel"
                inputMode="numeric"
                value={values.celular}
                onChange={(e) => set('celular', e.target.value.replace(/\D/g, ''))}
                error={errors.celular}
                maxLength={15}
              />
              <SelectField
                label="Carrera"
                className="sm:col-span-2"
                options={CARRERAS.includes(values.carrera as (typeof CARRERAS)[number]) || !values.carrera ? CARRERAS : [values.carrera, ...CARRERAS]}
                placeholder="Selecciona tu carrera"
                value={values.carrera}
                onChange={(e) => set('carrera', e.target.value)}
                error={errors.carrera}
              />
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-ink">¿Qué buscas?</legend>
              <div className="flex flex-wrap gap-2">
                {BUSCO_OPCIONES.map((opcion) => {
                  const active = busco.includes(opcion.value);
                  return (
                    <button
                      key={opcion.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setBusco((prev) =>
                          prev.includes(opcion.value) ? prev.filter((v) => v !== opcion.value) : [...prev, opcion.value],
                        )
                      }
                      className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                        active ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink hover:border-brand'
                      }`}
                    >
                      <span aria-hidden="true">{opcion.emoji}</span> {opcion.value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <p className="text-sm text-muted">El correo institucional no se puede cambiar.</p>
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setEditing(false)} disabled={update.isPending}>
                Cancelar
              </Button>
              <Button type="submit" loading={update.isPending}>
                Guardar cambios
              </Button>
            </div>
          </form>
        ) : (
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <Info label="Correo institucional" value={user.correo} />
            <Info label="Celular" value={user.celular ?? 'Sin registrar'} />
            <Info label="Carrera" value={user.carrera?.nombre ?? 'Sin registrar'} />
            <div className="sm:col-span-2">
              <dt className="text-sm text-muted">¿Qué buscas?</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {(user.busco ?? []).length === 0 ? (
                  <span className="text-muted">Sin elegir. Toca "Editar perfil" para agregarlo.</span>
                ) : (
                  (user.busco ?? []).map((item) => (
                    <span key={item} className="rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand-dark">
                      {BUSCO_OPCIONES.find((o) => o.value === item)?.emoji} {item}
                    </span>
                  ))
                )}
              </dd>
            </div>
            <Info
              label="Miembro desde"
              value={Number.isNaN(createdAt.getTime()) ? '—' : dateFormatter.format(createdAt)}
            />
          </dl>
        )}
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-medium break-words text-ink">{value}</dd>
    </div>
  );
}
