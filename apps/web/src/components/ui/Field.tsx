import { useId, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';

const controlBase =
  'block w-full min-h-11 rounded-xl border bg-surface px-4 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 disabled:bg-canvas disabled:text-muted';

interface BaseProps {
  label: string;
  error?: string;
  hint?: string;
}

function Messages({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error) {
    return (
      <p id={`${id}-msg`} className="mt-1.5 text-sm text-danger" role="alert">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={`${id}-msg`} className="mt-1.5 text-sm text-muted">
        {hint}
      </p>
    );
  }
  return null;
}


export function TextField({ label, error, hint, className = '', ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={`${controlBase} ${error ? 'border-danger' : 'border-line'}`}
        {...rest}
      />
      <Messages id={id} error={error} hint={hint} />
    </div>
  );
}

interface SelectFieldProps extends BaseProps, SelectHTMLAttributes<HTMLSelectElement> {
  options: readonly string[];
  placeholder?: string;
}

export function SelectField({ label, error, hint, options, placeholder, className = '', ...rest }: SelectFieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={`${controlBase} ${error ? 'border-danger' : 'border-line'}`}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <Messages id={id} error={error} hint={hint} />
    </div>
  );
}
