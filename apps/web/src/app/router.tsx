import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Link } from 'react-router-dom';
import { AppShell } from './AppShell';
import { GuestRoute, ProtectedRoute } from './ProtectedRoute';

// Carga diferida: cada página se descarga solo cuando se visita.
const LoginPage = lazy(() => import('../features/auth/LoginPage'));
const RegisterPage = lazy(() => import('../features/auth/RegisterPage'));
const HomePage = lazy(() => import('../features/home/HomePage'));
const ProfilePage = lazy(() => import('../features/profile/ProfilePage'));
const DiscoverPage = lazy(() => import('../features/discover/DiscoverPage'));
const MatchesPage = lazy(() => import('../features/matches/MatchesPage'));
const ChatPage = lazy(() => import('../features/chat/ChatPage'));

function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Cargando">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
    </div>
  );
}

function page(node: ReactNode) {
  return <Suspense fallback={<Loading />}>{node}</Suspense>;
}

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-bold text-brand">404</p>
      <h1 className="mt-4 text-2xl font-bold text-ink">Esta página se perdió de la manada</h1>
      <Link to="/" className="mt-6 font-semibold text-brand-dark underline">
        Volver al inicio
      </Link>
    </main>
  );
}

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      { path: '/login', element: page(<LoginPage />) },
      { path: '/registro', element: page(<RegisterPage />) },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: page(<HomePage />) },
          { path: '/perfil', element: page(<ProfilePage />) },
          { path: '/descubrir', element: page(<DiscoverPage />) },
          { path: '/matches', element: page(<MatchesPage />) },
          { path: '/chat/:matchId', element: page(<ChatPage />) },
        ],
      },
    ],
  },
  { path: '*', element: <NotFound /> },
]);
