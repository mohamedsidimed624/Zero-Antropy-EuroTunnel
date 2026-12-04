import { ArrowRight, Gamepad2, TrainFront } from 'lucide-react';
import { Link } from 'react-router';

import { cn } from '@/components/ui';
import { ROUTES } from '@/constants';
import { useLanguage } from '@/features/language';

import { SectionHeading } from './SectionHeading';

/** The features available today, presented as two boarding passes. */
export function JourneySection() {
  const { t } = useLanguage();

  const passes = [
    {
      to: ROUTES.traversal,
      icon: TrainFront,
      title: t('home.traversal.title'),
      description: t('home.traversal.description'),
      className: 'bg-navy-900 text-white lg:col-span-3',
      muted: 'text-slate-300',
    },
    {
      to: ROUTES.familyBreak,
      icon: Gamepad2,
      title: t('home.familyBreak.title'),
      description: t('home.familyBreak.description'),
      className: 'border border-line bg-surface text-fg lg:col-span-2',
      muted: 'text-fg-muted',
    },
  ];

  return (
    <section aria-labelledby="home-journey-title">
      <SectionHeading
        id="home-journey-title"
        eyebrow={t('home.actions')}
        title={t('home.journey.title')}
      />
      <div className="grid gap-5 lg:grid-cols-5">
        {passes.map(({ to, icon: Icon, title, description, className, muted }) => (
          <Link
            key={to}
            to={to}
            className={cn(
              'group flex min-h-64 flex-col justify-between gap-10 rounded-3xl p-7 transition-transform hover:-translate-y-1 sm:p-9',
              className,
            )}
          >
            <span className="flex items-center justify-between">
              <Icon className="size-10" strokeWidth={1.25} aria-hidden="true" />
              <span className="grid size-12 place-items-center rounded-full border border-current/30">
                <ArrowRight
                  className="size-5 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </span>
            <span className="border-t border-dashed border-current/30 pt-6">
              <span className="home-display block text-2xl sm:text-3xl">{title}</span>
              <span className={cn('mt-2 block text-sm', muted)}>{description}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
