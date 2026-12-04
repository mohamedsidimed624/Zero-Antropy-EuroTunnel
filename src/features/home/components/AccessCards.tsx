import { ArrowRight, Gamepad2, TrainFront } from 'lucide-react';
import { Link } from 'react-router';

import { cn } from '@/components/ui';
import { ROUTES } from '@/constants';
import { useLanguage } from '@/features/language';

/** The two ways into the module. */
export function AccessCards() {
  const { t } = useLanguage();

  const accesses = [
    {
      to: ROUTES.traversal,
      icon: TrainFront,
      title: t('nav.traversal'),
      description: t('home.traversal.description'),
      action: t('home.traversal.title'),
      card: 'bg-linear-to-br from-navy-700 to-navy-900 text-white',
      muted: 'text-slate-200',
      button: 'bg-white text-navy-900',
    },
    {
      to: ROUTES.familyBreak,
      icon: Gamepad2,
      title: t('nav.familyBreak'),
      description: t('home.familyBreak.description'),
      action: t('home.familyBreak.cta'),
      card: 'border border-line bg-surface text-fg',
      muted: 'text-fg-muted',
      button: 'bg-accent text-on-accent',
    },
  ];

  return (
    <nav aria-label={t('home.actions')} className="grid gap-5 md:grid-cols-2">
      {accesses.map(({ to, icon: Icon, title, description, action, card, muted, button }) => (
        <Link
          key={to}
          to={to}
          className={cn(
            'group relative flex flex-col items-start overflow-hidden rounded-3xl p-6 transition-transform hover:-translate-y-1 sm:p-8',
            card,
          )}
        >
          <Icon
            className="pointer-events-none absolute -top-6 -right-6 size-40 opacity-10 transition-transform duration-500 group-hover:-translate-x-3"
            strokeWidth={1}
            aria-hidden="true"
          />
          <Icon className="size-9" strokeWidth={1.5} aria-hidden="true" />
          <span className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">{title}</span>
          <span className={cn('mt-2 mb-6 max-w-sm text-sm', muted)}>{description}</span>
          <span
            className={cn(
              'mt-auto inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold',
              button,
            )}
          >
            {action}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </Link>
      ))}
    </nav>
  );
}
