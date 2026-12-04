import { TrainFront } from 'lucide-react';

import { ThemeToggle } from '@/components/shared';
import { MUSEUM_INTEGRATION } from '@/constants';
import { LanguageSwitcher, useLanguage } from '@/features/language';
import { NetworkStatusIndicator } from '@/features/offline';

import { MuseumReturn } from './MuseumReturn';
import { TunnelScene } from './TunnelScene';

/** The gate of the Getlink module: the title, its subtitle and the way back to the museum. */
export function EntryHero() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="home-title"
      className="home-hero relative isolate overflow-hidden rounded-[2rem] text-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-8">
        <MuseumReturn />
        {/* Without the Getlink header, its controls stay available here. */}
        {MUSEUM_INTEGRATION.hideHeader && (
          <div
            role="group"
            aria-label={t('home.preferences')}
            className="flex items-center gap-1 rounded-full bg-surface px-2 py-1 text-fg"
          >
            <NetworkStatusIndicator />
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        )}
      </div>

      <TunnelScene className="pointer-events-none absolute top-16 -right-20 -z-10 w-[24rem] opacity-30 sm:w-[28rem] lg:top-[4.5rem] lg:right-8 lg:w-[25rem] lg:opacity-100" />

      <div className="home-rise flex flex-col justify-center px-5 py-12 sm:px-8 lg:min-h-[25rem] lg:max-w-[36rem] lg:pl-12">
        <h1
          id="home-title"
          className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl"
        >
          {t('app.subtitle')}
        </h1>
        <p className="mt-6 max-w-lg text-lg text-sky-100 sm:text-xl">{t('home.subtitle')}</p>
      </div>

      <div className="border-t border-white/10 bg-black/25 px-5 py-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="size-3 shrink-0 rounded-full border-2 border-sky-300" />
          <div className="relative h-6 flex-1 overflow-hidden">
            <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/25" />
            <span className="home-shuttle absolute inset-y-0 left-0 flex w-[calc(100%-1.5rem)]">
              <TrainFront className="size-6 shrink-0 text-sky-300" />
            </span>
          </div>
          <span className="size-3 shrink-0 rounded-full border-2 border-sky-300" />
        </div>
      </div>
    </section>
  );
}
