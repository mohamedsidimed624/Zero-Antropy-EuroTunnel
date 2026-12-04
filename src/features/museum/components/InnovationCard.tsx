import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';

import { cn } from '@/components/ui';
import { useLanguage } from '@/features/language';

import type { Innovation } from '../types';
import { InnovationArtwork } from './InnovationArtwork';

interface InnovationCardProps {
  innovation: Innovation;
  /** Large version, used for the highlighted exhibit. */
  featured?: boolean;
  className?: string;
}

/** An exhibit: picture, year, category, short description and (later) a link to its page. */
export function InnovationCard({ innovation, featured, className }: InnovationCardProps) {
  const { t } = useLanguage();
  const { year, category, titleKey, descriptionKey, image, href, isDemo } = innovation;

  return (
    <article className={cn('group flex flex-col', className)}>
      <div
        className={cn(
          'relative overflow-hidden rounded-t-[10rem] rounded-b-2xl bg-linear-to-b from-navy-700 to-navy-950',
          featured ? 'min-h-72 flex-1' : 'h-56',
        )}
      >
        <div className="absolute inset-0 p-10 transition-transform duration-500 group-hover:scale-105">
          {image ? (
            <img src={image} alt="" loading="lazy" className="h-full w-full object-contain" />
          ) : (
            <InnovationArtwork category={category} />
          )}
        </div>
        {isDemo && (
          <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white">
            {t('museum.demoBadge')}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-3 border-b border-line pb-2">
        <span className="home-display home-brass text-3xl">{year}</span>
        <span className="text-xs font-semibold tracking-[0.2em] text-fg-muted uppercase">
          {t(`museum.category.${category}`)}
        </span>
      </div>
      <h3 className={cn('home-display mt-3', featured ? 'text-3xl' : 'text-xl')}>{t(titleKey)}</h3>
      <p className="mt-2 text-sm text-fg-muted">{t(descriptionKey)}</p>

      {href ? (
        <Link to={href} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent">
          {t('museum.viewRecord')}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <p className="mt-3 text-sm text-fg-muted italic">{t('museum.recordSoon')}</p>
      )}
    </article>
  );
}
