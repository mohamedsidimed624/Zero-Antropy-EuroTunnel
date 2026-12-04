import type { ReactNode } from 'react';

import { useTheme } from '@/contexts/theme';

import type { TunnelActivity } from './activities';
import { EventToast } from './components/EventToast';
import { StatusBadge } from './components/StatusPanel';
import { TraversalDashboard } from './components/TraversalDashboard';
import { TunnelOverlay } from './components/TunnelOverlay';
import { useReplayAnimation } from './hooks/useReplayAnimation';
import { useTraversalText } from './hooks/useTraversalText';
import { TraversalProvider } from './TraversalProvider';

import '@/styles/traversal.css';

export interface TraversalExperienceProps {
  /** Jeux et quiz proposés dès l'entrée dans le tunnel. */
  activities?: TunnelActivity[];
  onActivitySelect?: (activity: TunnelActivity) => void;
  /** Contenu de la pause familiale (le mini-jeu). `close` referme le panneau. */
  familyBreak?: (close: () => void) => ReactNode;
  showControls?: boolean;
}

function ExperienceLayout({ showControls = true, ...dashboard }: TraversalExperienceProps) {
  const { t, language } = useTraversalText();
  const { theme } = useTheme();
  // Changement de langue : bref fondu du contenu, sans le remonter.
  const fadeRef = useReplayAnimation<HTMLDivElement>('tr-lang-fade', language, 400);
  const sections = [
    ...(showControls ? [{ href: '#controls', label: t('nav.controls') }] : []),
    { href: '#dashboard', label: t('nav.dashboard') },
    { href: '#timeline', label: t('nav.timeline') },
  ];

  return (
    <div className="tr-root rounded-3xl p-3 sm:p-6" data-theme={theme === 'dark' ? 'tunnel' : 'day'}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold sm:text-2xl">{t('app.title')}</h1>
          <p className="text-sm text-[color:var(--tr-muted)]">{t('app.subtitle')}</p>
        </div>
        <StatusBadge />
      </div>

      <nav aria-label={t('nav.menu')} className="mb-4 flex gap-1 overflow-x-auto">
        {sections.map((section) => (
          <a
            key={section.href}
            href={section.href}
            className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-[color:var(--tr-muted)] hover:bg-[var(--tr-accent-soft)] hover:text-[color:var(--tr-text)] focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)]"
          >
            {section.label}
          </a>
        ))}
      </nav>

      <div ref={fadeRef}>
        <TraversalDashboard {...dashboard} showControls={showControls} />
      </div>

      <TunnelOverlay />
      <EventToast />
    </div>
  );
}

/**
 * L'interface de la traversée, à placer dans l'application (route /traversal).
 * La langue et le thème sont ceux de l'application : leurs fournisseurs sont déjà montés.
 */
export function TraversalExperience(props: TraversalExperienceProps) {
  return (
    <TraversalProvider>
      <ExperienceLayout {...props} />
    </TraversalProvider>
  );
}
