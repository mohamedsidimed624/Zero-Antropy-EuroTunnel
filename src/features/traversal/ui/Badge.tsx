import type { ReactNode } from 'react';
import { cn } from './cn';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning';

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--tr-surface-2)] text-[color:var(--tr-muted)] border-[color:var(--tr-border)]',
  accent: 'bg-[var(--tr-accent-soft)] text-[color:var(--tr-accent)] border-transparent',
  success: 'text-[color:var(--tr-success)] border-[color:var(--tr-border)] bg-transparent',
  warning: 'text-[color:var(--tr-warning)] border-[color:var(--tr-border)] bg-transparent',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
