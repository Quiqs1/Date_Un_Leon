import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { selectToken, useSession } from '../../stores/session';

function requireToken(token: string | null): string {
  if (!token) throw new Error('Sin sesión');
  return token;
}

export function useDiscover() {
  const token = useSession(selectToken);
  return useQuery({
    queryKey: ['discover'],
    queryFn: () => api.discover(requireToken(token)),
    enabled: token !== null,
    staleTime: 0,
  });
}

export function useLike() {
  const token = useSession(selectToken);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: number) => api.like(requireToken(token), userId),
    onSuccess: (result) => {
      if (result.matched) void queryClient.invalidateQueries({ queryKey: ['matches'] });
    },
  });
}

export function useMatches() {
  const token = useSession(selectToken);
  return useQuery({
    queryKey: ['matches'],
    queryFn: () => api.matches(requireToken(token)),
    enabled: token !== null,
    staleTime: 0,
    refetchInterval: 10_000,
  });
}

/** La conversación se actualiza sola cada 3 segundos mientras está abierta. */
export function useConversation(matchId: number) {
  const token = useSession(selectToken);
  return useQuery({
    queryKey: ['conversation', matchId],
    queryFn: () => api.conversation(requireToken(token), matchId),
    enabled: token !== null && Number.isSafeInteger(matchId),
    staleTime: 0,
    refetchInterval: 3_000,
  });
}

export function useSendMessage(matchId: number) {
  const token = useSession(selectToken);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contenido: string) => api.sendMessage(requireToken(token), matchId, contenido),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['conversation', matchId] });
      void queryClient.invalidateQueries({ queryKey: ['matches'] });
    },
  });
}
