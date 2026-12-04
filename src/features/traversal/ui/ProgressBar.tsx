import { cn } from './cn';

export function ProgressBar({
  value,
  label,
  className,
  live = false,
}: {
  value: number;
  label: string;
  className?: string;
  /** true quand la valeur change en continu : pas de transition, la barre suit directement. */
  live?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('w-full', className)}>
      <div className="mb-1.5 flex items-baseline justify-between text-xs text-[color:var(--tr-muted)]">
        <span>{label}</span>
        <span className="font-semibold tabular-nums text-[color:var(--tr-text)]">{clamped}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--tr-surface-2)]"
      >
        <div
          className="h-full rounded-full bg-[var(--tr-accent)]"
          style={{ width: `${clamped}%`, transition: live ? 'none' : 'width 1s cubic-bezier(0.65, 0, 0.35, 1)' }}
        />
      </div>
    </div>
  );
}
