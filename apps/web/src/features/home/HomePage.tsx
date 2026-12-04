import { Link } from 'react-router-dom';
import { useProfile } from '../profile/useProfile';

const secciones = [
  { title: 'Descubrir', text: 'Conoce a estudiantes con tus mismos gustos e intereses.', icon: '🦁', to: '/descubrir' },
  { title: 'Matches', text: 'Cuando ambos se den like, aparecerán aquí.', icon: '🧡', to: '/matches' },
  { title: 'Chat', text: 'Platica con tus matches.', icon: '💬', to: '/matches' },
];

export default function HomePage() {
  const { data: user } = useProfile();

  const missing = user ? [!user.celular && 'celular', !user.carrera && 'carrera'].filter(Boolean) : [];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-brand p-6 text-white sm:p-10">
        <p className="text-sm font-medium tracking-wide text-white/85 uppercase">Inicio</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">¡Hola{user ? `, ${user.nombre}` : ''}! 👋</h1>
        <p className="mt-3 max-w-xl text-lg text-white/90">
          Bienvenido a Date A Lion, la red para conectar con tu manada universitaria.
        </p>
        <Link
          to="/perfil"
          className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-brand-dark hover:bg-brand-soft"
        >
          Ver mi perfil
        </Link>
      </section>

      {missing.length > 0 && (
        <section className="rounded-2xl border border-brand/30 bg-brand-soft p-5 text-ink" role="status">
          <p className="font-semibold">Completa tu perfil</p>
          <p className="mt-1 text-sm text-muted">
            Te falta agregar: {missing.join(' y ')}.{' '}
            <Link to="/perfil" className="font-semibold text-brand-dark underline">
              Completar ahora
            </Link>
          </p>
        </section>
      )}

      <section aria-labelledby="secciones-title">
        <h2 id="secciones-title" className="mb-4 text-lg font-semibold text-ink">
          ¿Qué quieres hacer?
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {secciones.map((item) => (
            <li key={item.title}>
              <Link
                to={item.to}
                className="block h-full rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand"
              >
                <span className="text-3xl" aria-hidden="true">
                  {item.icon}
                </span>
                <h3 className="mt-3 font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm text-muted">{item.text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
