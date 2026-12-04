import type { ReactNode } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { useTheme } from '../../hooks/useTheme';
import { Header, type NavItem } from './Header';

/**
 * Coque de l'application : applique le thème (data-theme), la transition
 * de langue, l'en-tête et la navigation. Responsive mobile / tablette / desktop.
 */
export function AppShell({
  children,
  nav,
  headerStatus,
  overlay,
}: {
  children: ReactNode;
  nav: NavItem[];
  headerStatus?: ReactNode;
  /** Couches au-dessus du contenu (transition tunnel, notifications...). */
  overlay?: ReactNode;
}) {
  const { theme } = useTheme();
  const { isSwitching } = useLanguage();

  return (
    <div className="tr-root min-h-screen font-sans antialiased" data-theme={theme}>
      <Header nav={nav} status={headerStatus} />
      <main className="tr-lang mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6" data-switching={isSwitching}>
        {children}
      </main>
      {overlay}
    </div>
  );
}
