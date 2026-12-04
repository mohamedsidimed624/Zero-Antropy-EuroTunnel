import { useLanguage } from '../../hooks/useLanguage';
import { useTheme } from '../../hooks/useTheme';
import { MoonIcon, SunIcon } from './Icons';
import { cn } from './cn';

/** Bouton manuel clair / tunnel (le mode tunnel s'active aussi tout seul avec enterTunnel). */
export function ThemeToggle({ className }: { className?: string }) {
  const { isTunnel, locked, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const label = isTunnel ? t('theme.tunnel') : t('theme.day');
  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={locked}
      aria-label={`${t('theme.toggle')} (${label})`}
      title={locked ? t('theme.locked') : label}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[color:var(--tr-border)] bg-[var(--tr-surface-2)] text-[color:var(--tr-accent)] outline-none',
        'enabled:hover:border-[color:var(--tr-accent)] focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)] disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
    >
      {isTunnel ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
