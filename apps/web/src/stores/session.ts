import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Session, UserProfile } from '../lib/api';

// Estado de CLIENTE (sesión). Los datos del servidor (perfil actualizado)
// viven en TanStack Query; aquí solo guardamos el token y el usuario de login.

interface SessionState {
  accessToken: string | null;
  user: UserProfile | null;
  signIn: (session: Session) => void;
  setUser: (user: UserProfile) => void;
  signOut: () => void;
}

/** Lee el campo `exp` del JWT para saber si ya caducó (la API emite tokens de 1 h). */
export function isTokenExpired(token: string): boolean {
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return true;
    const json = atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/'));
    const payload: unknown = JSON.parse(json);
    if (typeof payload !== 'object' || payload === null || !('exp' in payload)) return true;
    const exp = payload.exp;
    return typeof exp !== 'number' || exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      signIn: ({ accessToken, user }) => set({ accessToken, user }),
      setUser: (user) => set({ user }),
      signOut: () => set({ accessToken: null, user: null }),
    }),
    {
      name: 'date-a-lion-session',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ accessToken: state.accessToken, user: state.user }),
      // Al recargar la página, si el token ya expiró se descarta.
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken && isTokenExpired(state.accessToken)) state.signOut();
      },
    },
  ),
);

// Selectores: cada componente se suscribe solo a lo que usa (evita re-renders).
export const selectToken = (s: SessionState) => s.accessToken;
export const selectUser = (s: SessionState) => s.user;
export const selectIsAuthenticated = (s: SessionState) =>
  s.accessToken !== null && !isTokenExpired(s.accessToken);
export const selectSignIn = (s: SessionState) => s.signIn;
export const selectSignOut = (s: SessionState) => s.signOut;
export const selectSetUser = (s: SessionState) => s.setUser;
