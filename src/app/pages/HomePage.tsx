import { Gamepad2, MapPin, TrainFront } from 'lucide-react';

import { ActionCard } from '@/components/shared';
import { APP_TITLE, ROUTES } from '@/constants';
import { useLanguage } from '@/features/language';

export function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-8 sm:space-y-10">
      <section
        aria-labelledby="home-title"
        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-navy-900 via-navy-800 to-navy-700 px-6 py-12 text-white sm:px-10 sm:py-16"
      >
        <TunnelArches className="pointer-events-none absolute -right-16 -bottom-24 hidden w-96 text-white/10 md:block" />

        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.25em] text-sky-300 uppercase">
            {t('home.eyebrow')}
          </p>
          <h1
            id="home-title"
            className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-5xl"
          >
            {APP_TITLE}
          </h1>
          <p className="mt-4 text-lg text-slate-300 sm:text-xl">{t('app.subtitle')}</p>
          <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm text-slate-200">
            <MapPin className="size-4" aria-hidden="true" />
            {t('home.route')}
          </p>
        </div>
      </section>

      <section aria-label={t('home.actions')} className="grid gap-4 md:grid-cols-2">
        <ActionCard
          to={ROUTES.traversal}
          icon={TrainFront}
          title={t('home.traversal.title')}
          description={t('home.traversal.description')}
        />
        <ActionCard
          to={ROUTES.familyBreak}
          icon={Gamepad2}
          title={t('home.familyBreak.title')}
          description={t('home.familyBreak.description')}
        />
      </section>
    </div>
  );
}

function TunnelArches({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" fill="none" className={className} aria-hidden="true">
      <path d="M40 400V200a160 160 0 0 1 320 0v200" stroke="currentColor" strokeWidth="24" />
      <path d="M100 400V210a100 100 0 0 1 200 0v190" stroke="currentColor" strokeWidth="16" />
      <path d="M160 400V220a40 40 0 0 1 80 0v180" stroke="currentColor" strokeWidth="10" />
    </svg>
  );
}
