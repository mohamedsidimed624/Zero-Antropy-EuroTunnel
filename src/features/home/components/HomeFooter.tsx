import { Link } from 'react-router';

import { BrandMark } from '@/components/shared';
import { APP_TITLE, ROUTES } from '@/constants';
import { useLanguage } from '@/features/language';

/** Footer of the home page only; the other pages keep the compact one. */
export function HomeFooter() {
  const { t } = useLanguage();

  const links = [
    { to: ROUTES.home, label: t('nav.home') },
    { to: ROUTES.traversal, label: t('nav.traversal') },
    { to: ROUTES.familyBreak, label: t('nav.familyBreak') },
    { to: ROUTES.networkStatus, label: t('network.label') },
  ];

  return (
    <footer className="bg-navy-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <BrandMark className="size-10" />
            <p className="home-display mt-4 max-w-md text-2xl sm:text-3xl">{t('app.subtitle')}</p>
          </div>
          <nav aria-label={t('home.footer.nav')}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
              {links.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="hover:text-white hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-slate-400 sm:flex-row sm:justify-between">
          <p>{t('footer.challenge')}</p>
          <p className="tracking-[0.2em]">{APP_TITLE}</p>
        </div>
      </div>
    </footer>
  );
}
