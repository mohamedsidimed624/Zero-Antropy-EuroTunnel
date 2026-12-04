import { ArrowDown, MapPin, TrainFront } from 'lucide-react';
import { Link } from 'react-router';

import { cn } from '@/components/ui';
import { APP_TITLE, ROUTES } from '@/constants';
import { useLanguage } from '@/features/language';

import { TunnelScene } from './TunnelScene';

interface HeroSectionProps {
  /** id of the section opened by "Explore the museum". */
  museumId: string;
}

export function HeroSection({ museumId }: HeroSectionProps) {
  const { t } = useLanguage();

  // A button, not a #hash link: the URL and the router history stay untouched.
  const exploreMuseum = () => {
    const target = document.getElementById(museumId);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  const timeline = [
    { year: '2006', label: t('home.timeline.past'), current: false },
    { year: '2026', label: t('home.timeline.now'), current: true },
    { year: '2046', label: t('home.timeline.future'), current: false },
  ];

  return (
    <section
      aria-labelledby="home-title"
      className="home-hero relative isolate overflow-hidden rounded-[2rem] text-white"
    >
      <TunnelScene className="pointer-events-none absolute -top-4 -right-24 -z-10 w-[26rem] opacity-25 sm:w-[32rem] lg:top-6 lg:-right-8 lg:w-[32rem] lg:opacity-100" />

      <div className="home-rise px-6 pt-10 pb-12 sm:px-10 sm:pt-16 lg:max-w-[42rem] lg:px-14 lg:pb-16">
        <p className="text-xs font-semibold tracking-[0.22em] text-sky-300 uppercase">
          {t('home.eyebrow')}
        </p>
        <h1
          id="home-title"
          className="home-display mt-5 text-[2.5rem] text-balance sm:text-6xl lg:text-[4.25rem]"
        >
          {t('home.hero.titleLead')}{' '}
          <em className="text-[#e8bb6e]">{t('home.hero.titleAccent')}</em>
        </h1>
        <p className="mt-6 max-w-lg text-base text-slate-300 sm:text-lg">
          {t('home.hero.description')}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={exploreMuseum}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#e8bb6e] px-6 text-sm font-semibold text-navy-950 transition-colors hover:bg-[#f6d49a]"
          >
            {t('home.hero.explore')}
            <ArrowDown className="size-4" aria-hidden="true" />
          </button>
          <Link
            to={ROUTES.traversal}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/30 px-6 text-sm font-semibold transition-colors hover:bg-white/10"
          >
            <TrainFront className="size-4" aria-hidden="true" />
            {t('home.traversal.title')}
          </Link>
        </div>

        <p className="mt-8 flex items-center gap-2 text-sm text-slate-300">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          {t('home.route')}
        </p>
      </div>

      <div className="border-t border-white/15 bg-black/20 px-6 py-5 sm:px-10 lg:px-14">
        <ol aria-label={t('home.timeline.label')} className="grid grid-cols-3 gap-3">
          {timeline.map(({ year, label, current }) => (
            <li
              key={year}
              className={cn('border-t-2 pt-3', current ? 'border-[#e8bb6e]' : 'border-white/20')}
            >
              <span
                className={cn('home-display block text-2xl sm:text-4xl', current && 'text-[#e8bb6e]')}
              >
                {year}
              </span>
              <span className="mt-1 block text-xs text-slate-400 sm:text-sm">{label}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[0.65rem] tracking-[0.3em] text-slate-400 uppercase">{APP_TITLE}</p>
      </div>
    </section>
  );
}
