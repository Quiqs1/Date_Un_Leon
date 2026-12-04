import { Link } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { useMatches } from '../social/hooks';

export default function MatchesPage() {
  const matches = useMatches();

  if (matches.isPending) {
    return <div className="h-64 animate-pulse rounded-2xl bg-line" aria-busy="true" aria-label="Cargando" />;
  }
  if (matches.isError) {
    return (
      <div className="space-y-4">
        <Alert>{matches.error.message}</Alert>
        <Button variant="secondary" onClick={() => void matches.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Matches y chats</h1>
        <p className="text-muted">Personas con las que hiciste match.</p>
      </div>

      {matches.data.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <p className="text-4xl" aria-hidden="true">
            💬
          </p>
          <h2 className="mt-3 text-lg font-semibold text-ink">Aún no tienes matches</h2>
          <p className="mt-1 text-sm text-muted">Dale like a alguien en Descubrir. Si te da like de vuelta, aparecerá aquí.</p>
          <Link
            to="/descubrir"
            className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Ir a Descubrir
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {matches.data.map((m) => (
            <li key={m.id_match}>
              <Link to={`/chat/${m.id_match}`} className="flex items-center gap-4 p-4 hover:bg-canvas">
                <Avatar nombre={m.user.nombre} apellidos={m.user.apellidos} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">
                    {m.user.nombre} {m.user.apellidos}
                  </p>
                  <p className="truncate text-sm text-muted">
                    {m.lastMessage ? m.lastMessage.contenido : 'Rompe el hielo, ¡di hola! 👋'}
                  </p>
                </div>
                <span aria-hidden="true" className="text-muted">
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
