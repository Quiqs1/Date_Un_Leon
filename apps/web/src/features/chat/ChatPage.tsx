import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { selectUser, useSession } from '../../stores/session';
import { Alert } from '../../components/ui/Alert';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { useConversation, useSendMessage } from '../social/hooks';

const timeFormatter = new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' });

export default function ChatPage() {
  const params = useParams();
  const matchId = Number(params.matchId);
  const me = useSession(selectUser);
  const conversation = useConversation(matchId);
  const send = useSendMessage(matchId);
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const count = conversation.data?.messages.length ?? 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [count]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contenido = text.trim();
    if (!contenido) return;
    send.mutate(contenido, { onSuccess: () => setText('') });
  }

  if (conversation.isPending) {
    return <div className="mx-auto h-96 max-w-2xl animate-pulse rounded-2xl bg-line" aria-busy="true" aria-label="Cargando" />;
  }
  if (conversation.isError) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Alert>{conversation.error.message}</Alert>
        <Link to="/matches" className="font-semibold text-brand-dark underline">
          Volver a mis matches
        </Link>
      </div>
    );
  }

  const { user, messages } = conversation.data;

  return (
    <div className="mx-auto flex h-[calc(100dvh-9rem)] max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <header className="flex items-center gap-3 border-b border-line p-4">
        <Link to="/matches" className="min-h-11 px-2 py-2 text-xl text-muted hover:text-ink" aria-label="Volver a matches">
          ‹
        </Link>
        <Avatar nombre={user.nombre} apellidos={user.apellidos} />
        <div className="min-w-0">
          <h1 className="truncate font-semibold text-ink">
            {user.nombre} {user.apellidos}
          </h1>
          <p className="truncate text-sm text-muted">@{user.username}</p>
        </div>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto bg-canvas p-4" role="log" aria-live="polite" aria-label="Mensajes">
        {messages.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">Aún no hay mensajes. ¡Di hola a {user.nombre}! 👋</p>
        )}
        {messages.map((m) => {
          const mine = m.id_emisor === me?.id_user;
          return (
            <div key={m.id_mensaje} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm break-words ${
                  mine ? 'rounded-br-sm bg-brand-dark text-white' : 'rounded-bl-sm border border-line bg-surface text-ink'
                }`}
              >
                <p className="whitespace-pre-wrap">{m.contenido}</p>
                <p className={`mt-1 text-right text-[11px] ${mine ? 'text-white/80' : 'text-muted'}`}>
                  {timeFormatter.format(new Date(m.created_at))}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-line p-3">
        {send.error instanceof Error && <Alert>{send.error.message}</Alert>}
        <div className="flex gap-2">
          <label htmlFor="mensaje" className="sr-only">
            Escribe un mensaje
          </label>
          <input
            id="mensaje"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
            autoComplete="off"
            placeholder="Escribe un mensaje…"
            className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-4 text-base focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
          />
          <Button type="submit" loading={send.isPending} disabled={!text.trim()}>
            Enviar
          </Button>
        </div>
      </form>
    </div>
  );
}
