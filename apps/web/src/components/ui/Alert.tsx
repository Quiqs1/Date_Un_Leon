import type { ReactNode } from 'react';

interface AlertProps {
  tone?: 'error' | 'success';
  children: ReactNode;
}

export function Alert({ tone = 'error', children }: AlertProps) {
  const styles =
    tone === 'error'
      ? 'border-danger/30 bg-danger-soft text-danger'
      : 'border-success/30 bg-success-soft text-success';
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}
