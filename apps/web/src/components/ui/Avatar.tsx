interface AvatarProps {
  nombre: string;
  apellidos: string;
  size?: 'sm' | 'lg';
  className?: string;
}

const sizes = {
  sm: 'h-9 w-9 text-sm',
  lg: 'h-24 w-24 text-3xl',
};


export function Avatar({ nombre, apellidos, size = 'sm', className = '' }: AvatarProps) {
  const initials = `${nombre.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-dark ${sizes[size]} ${className}`}
    >
      {initials}
    </span>
  );
}
