import { Outlet, ScrollRestoration } from 'react-router';

import { useLanguage } from '@/features/language';
import { PwaStatusToast } from '@/features/offline';

import { Footer } from './Footer';
import { Header } from './Header';

/** Shell rendered around every page: header, main content, footer and PWA notifications. */
export function AppLayout() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
      >
        {t('a11y.skipToContent')}
      </a>
      <Header />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <Outlet />
      </main>
      <Footer />
      <PwaStatusToast />
      <ScrollRestoration />
    </div>
  );
}
