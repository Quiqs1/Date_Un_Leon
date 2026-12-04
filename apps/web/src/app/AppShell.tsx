import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { selectSignOut, selectUser, useSession } from '../stores/session';
import { Avatar } from '../components/ui/Avatar';

const links = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/descubrir', label: 'Descubrir', end: false },
  { to: '/matches', label: 'Matches', end: false },
  { to: '/perfil', label: 'Perfil', end: false },
];

function navClass({ isActive }: { isActive: boolean }) {
  return `rounded-lg px-2 py-2 text-sm font-medium transition-colors sm:px-3 ${
    isActive ? 'bg-brand-soft text-brand-dark' : 'text-muted hover:bg-canvas hover:text-ink'
  }`;
}

/** Marco de las páginas privadas: barra superior con navegación y cierre de sesión. */
export function AppShell() {
  const user = useSession(selectUser);
  const signOut = useSession(selectSignOut);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    queryClient.clear();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
      >
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-1 px-2 sm:gap-3 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2" aria-label="Date A Lion, inicio">
            <img src="/logo.webp" alt="" className="h-9 w-9 object-contain" />
            <span className="hidden text-lg font-bold text-ink sm:inline">Date A Lion</span>
          </NavLink>
          <nav aria-label="Principal" className="flex items-center sm:gap-1">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {user && <Avatar nombre={user.nombre} apellidos={user.apellidos} className="hidden sm:inline-flex" />}
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-11 rounded-lg px-2 text-sm font-medium text-muted sm:px-3 hover:bg-canvas hover:text-ink"
            >
              Salir
            </button>
          </div>
        </div>
      </header>
      <main id="contenido" className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
