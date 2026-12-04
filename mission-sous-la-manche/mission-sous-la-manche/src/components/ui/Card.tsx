import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

export function Card({ title, icon, actions, children, className, ...rest }: CardProps) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-[color:var(--tr-border)] bg-[var(--tr-surface)] p-4 shadow-[var(--tr-shadow)] sm:p-5',
        className,
      )}
      {...rest}
    >
      {(title || actions) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex min-w-0 items-center gap-2 text-base font-semibold tracking-tight">
            {icon && <span className="text-[color:var(--tr-accent)]">{icon}</span>}
            {title}
          </h2>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}
