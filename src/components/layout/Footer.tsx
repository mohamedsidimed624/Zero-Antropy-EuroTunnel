import { useLocation } from 'react-router';

import { ROUTES } from '@/constants';
import { HomeFooter } from '@/features/home';
import { useLanguage } from '@/features/language';

export function Footer() {
  const { t } = useLanguage();
  const { pathname } = useLocation();

  if (pathname === ROUTES.home) return <HomeFooter />;

  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-fg-muted sm:px-6">
        {t('footer.challenge')}
      </div>
    </footer>
  );
}
