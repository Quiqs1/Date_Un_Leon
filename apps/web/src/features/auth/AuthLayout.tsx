import type { ReactNode } from 'react';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}


export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <img src="/logo.webp" alt="" className="h-12 w-12 rounded-xl bg-white object-contain p-1" />
          <span className="text-xl font-bold tracking-tight">Date A Lion</span>
        </div>
        <div className="relative z-10 max-w-md">
          <p className="text-4xl leading-tight font-bold">Conecta con tu manada universitaria.</p>
          <p className="mt-4 text-lg text-white/90">
            Encuentra gente de tu universidad con tus mismos gustos, pasatiempos e intereses.
          </p>
        </div>
        <p className="text-sm text-white/80">Solo para la comunidad @anahuac.mx</p>
        <div
          aria-hidden="true"
          className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-white/10"
        />
        <div aria-hidden="true" className="absolute top-1/3 -right-10 h-40 w-40 rounded-full bg-white/10" />
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <img src="/logo.webp" alt="" className="mb-3 h-20 w-20 object-contain" />
            <span className="text-2xl font-bold text-ink">Date A Lion</span>
          </div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
