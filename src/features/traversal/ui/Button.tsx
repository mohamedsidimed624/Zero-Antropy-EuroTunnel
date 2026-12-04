import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
}

const variants: Record<Variant, string> = {
  primary:
    'bg-[var(--tr-accent)] text-[color:var(--tr-accent-contrast)] hover:brightness-110 border border-transparent',
  secondary:
    'bg-[var(--tr-surface-2)] text-[color:var(--tr-text)] border border-[color:var(--tr-border)] hover:border-[color:var(--tr-accent)]',
  ghost: 'bg-transparent text-[color:var(--tr-text)] border border-transparent hover:bg-[var(--tr-accent-soft)]',
};

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
};

export function Button({ variant = 'secondary', size = 'md', icon, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-xl font-medium outline-none',
        'focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--tr-surface)]',
        'disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]',
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {icon && <span aria-hidden="true" className="shrink-0">{icon}</span>}
      {children}
    </button>
  );
}
