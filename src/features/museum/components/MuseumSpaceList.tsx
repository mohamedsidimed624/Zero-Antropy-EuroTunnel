import { Link } from 'react-router';

import { useLanguage } from '@/features/language';

import type { MuseumSpace } from '../types';

const ROW = 'grid grid-cols-[3rem_1fr] items-center gap-4 py-6 sm:grid-cols-[5rem_1fr_auto]';

/** Editorial index of the museum areas. An area without a route is announced, not clickable. */
export function MuseumSpaceList({ spaces }: { spaces: readonly MuseumSpace[] }) {
  const { t } = useLanguage();

  return (
    <ol className="border-t border-line">
      {spaces.map(({ id, icon: Icon, titleKey, descriptionKey, to }, index) => {
        const content = (
          <>
            <span className="home-display home-brass text-2xl sm:text-4xl" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="min-w-0">
              <span className="home-display block text-xl sm:text-2xl">{t(titleKey)}</span>
              <span className="mt-1 block text-sm text-fg-muted">{t(descriptionKey)}</span>
              {!to && (
                <span className="mt-2 inline-block rounded-full border border-line px-2.5 py-0.5 text-xs text-fg-muted">
                  {t('common.comingSoon')}
                </span>
              )}
            </span>
            <Icon className="hidden size-7 text-fg-muted sm:block" aria-hidden="true" />
          </>
        );

        return (
          <li key={id} id={`museum-${id}`} className="border-b border-line">
            {to ? (
              <Link to={to} className={ROW}>
                {content}
              </Link>
            ) : (
              <div className={ROW}>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
