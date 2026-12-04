import { useLanguage } from '../../hooks/useLanguage';
import { LANGUAGES } from '../../features/language';
import { cn } from './cn';

/** Sélecteur FR / EN réutilisable. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className={cn(
        'inline-flex rounded-xl border border-[color:var(--tr-border)] bg-[var(--tr-surface-2)] p-0.5',
        className,
      )}
    >
      {LANGUAGES.map((lang) => {
        const active = lang === language;
        return (
          <button
            key={lang}
            type="button"
            aria-pressed={active}
            onClick={() => setLanguage(lang)}
            className={cn(
              'h-8 min-w-10 rounded-[10px] px-2.5 text-xs font-bold uppercase tracking-wider outline-none',
              'focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)]',
              active
                ? 'bg-[var(--tr-accent)] text-[color:var(--tr-accent-contrast)] shadow-sm'
                : 'text-[color:var(--tr-muted)] hover:text-[color:var(--tr-text)]',
            )}
          >
            {lang}
          </button>
        );
      })}
    </div>
  );
}
