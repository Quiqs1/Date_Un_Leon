import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type UpdateProfileInput, type UserProfile } from '../../lib/api';
import { selectSetUser, selectToken, useSession } from '../../stores/session';

export const profileKey = ['users', 'me'] as const;


export function useProfile() {
  const token = useSession(selectToken);
  const cachedUser = useSession((s) => s.user);
  return useQuery({
    queryKey: profileKey,
    queryFn: () => {
      if (!token) throw new Error('Sin sesión');
      return api.getMe(token);
    },
    enabled: token !== null,
    
    placeholderData: cachedUser ?? undefined,
  });
}

export function useUpdateProfile() {
  const token = useSession(selectToken);
  const setUser = useSession(selectSetUser);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => {
      if (!token) throw new Error('Sin sesión');
      return api.updateMe(token, input);
    },
    onSuccess: (user: UserProfile) => {
      queryClient.setQueryData(profileKey, user);
      setUser(user);
    },
  });
}
