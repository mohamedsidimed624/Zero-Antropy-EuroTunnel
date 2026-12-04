import type { ReactNode } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';
import { ThemeToggle } from '../ui/ThemeToggle';
import { TrainIcon } from '../ui/Icons';

export interface NavItem {
  href: string;
  label: string;
}

export function Header({ nav, status }: { nav: NavItem[]; status?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <header className="sticky top-0 z-30 border-b border-[color:var(--tr-border)] bg-[color-mix(in_srgb,var(--tr-surface)_82%,transparent)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <a href="#dashboard" className="flex min-w-0 items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)] rounded-lg">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--tr-accent)] text-[color:var(--tr-accent-contrast)]">
            <TrainIcon size={20} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold leading-tight sm:text-base">{t('app.title')}</span>
            <span className="block truncate text-xs text-[color:var(--tr-muted)]">{t('app.subtitle')}</span>
          </span>
        </a>

        <div className="ml-auto flex items-center gap-2 md:order-3">
          {status}
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        <nav
          aria-label={t('nav.menu')}
          className="order-last -mx-1 flex w-full gap-1 overflow-x-auto md:order-2 md:w-auto"
        >
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-[color:var(--tr-muted)] outline-none hover:bg-[var(--tr-accent-soft)] hover:text-[color:var(--tr-text)] focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
