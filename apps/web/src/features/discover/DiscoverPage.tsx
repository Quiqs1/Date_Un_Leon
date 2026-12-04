import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { MatchSummary } from '../../lib/api';
import { Alert } from '../../components/ui/Alert';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { useDiscover, useLike } from '../social/hooks';

export default function DiscoverPage() {
  const discover = useDiscover();
  const like = useLike();
  // Quienes ya viste en esta sesión (Pasar solo oculta a la persona por ahora).
  const [seen, setSeen] = useState<number[]>([]);
  const [newMatch, setNewMatch] = useState<MatchSummary | null>(null);

  if (discover.isPending) {
    return <div className="mx-auto h-96 max-w-md animate-pulse rounded-2xl bg-line" aria-busy="true" aria-label="Cargando" />;
  }
  if (discover.isError) {
    return (
      <div className="space-y-4">
        <Alert>{discover.error.message}</Alert>
        <Button variant="secondary" onClick={() => void discover.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const queue = discover.data.filter((u) => !seen.includes(u.id_user));
  const current = queue[0];

  function next(userId: number) {
    setSeen((prev) => [...prev, userId]);
  }

  function handleLike(userId: number) {
    like.mutate(userId, {
      onSuccess: (result) => {
        if (result.matched && result.match) setNewMatch(result.match);
        next(userId);
      },
    });
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Descubrir</h1>
        <p className="text-muted">Conoce estudiantes de tu universidad.</p>
      </div>

      {newMatch && (
        <div className="rounded-2xl border border-brand bg-brand-soft p-5 text-center" role="status">
          <p className="text-3xl" aria-hidden="true">
            🧡
          </p>
          <p className="mt-2 text-lg font-bold text-ink">¡Es un match con {newMatch.user.nombre}!</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              to={`/chat/${newMatch.id_match}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Enviar mensaje
            </Link>
            <Button variant="ghost" onClick={() => setNewMatch(null)}>
              Seguir descubriendo
            </Button>
          </div>
        </div>
      )}

      {like.error instanceof Error && <Alert>{like.error.message}</Alert>}

      {current ? (
        <article className="overflow-hidden rounded-2xl border border-line bg-surface text-center shadow-sm">
          <div className="h-24 bg-gradient-to-r from-brand to-brand-dark" aria-hidden="true" />
          <div className="px-6 pb-8">
            <Avatar nombre={current.nombre} apellidos={current.apellidos} size="lg" className="-mt-12 ring-4 ring-surface" />
            <h2 className="mt-3 text-xl font-bold text-ink">
              {current.nombre} {current.apellidos}
            </h2>
            <p className="text-muted">@{current.username}</p>
            {current.carrera && (
              <p className="mx-auto mt-3 inline-block rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand-dark">
                {current.carrera.nombre}
              </p>
            )}
            <div className="mt-8 grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => next(current.id_user)} disabled={like.isPending}>
                Pasar
              </Button>
              <Button onClick={() => handleLike(current.id_user)} loading={like.isPending}>
                🧡 Me gusta
              </Button>
            </div>
          </div>
        </article>
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <p className="text-4xl" aria-hidden="true">
            🦁
          </p>
          <h2 className="mt-3 text-lg font-semibold text-ink">Ya viste a todos por ahora</h2>
          <p className="mt-1 text-sm text-muted">Vuelve más tarde, cuando se una más gente a la manada.</p>
          <div className="mt-5 flex justify-center gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setSeen([]);
                void discover.refetch();
              }}
            >
              Actualizar
            </Button>
            <Link
              to="/matches"
              className="inline-flex min-h-11 items-center rounded-xl px-5 text-sm font-semibold text-brand-dark hover:bg-brand-soft"
            >
              Ver mis matches
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
