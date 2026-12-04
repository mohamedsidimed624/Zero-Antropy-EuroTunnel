import { AppShell } from '../../components/layout/AppShell';
import { useLanguage } from '../../hooks/useLanguage';
import { LanguageProvider, type Language } from '../language';
import type { TunnelActivity } from './activities';
import { EventToast } from './components/EventToast';
import { StatusBadge } from './components/StatusPanel';
import { TraversalDashboard } from './components/TraversalDashboard';
import { TunnelOverlay } from './components/TunnelOverlay';
import { ThemeProvider } from './ThemeProvider';
import { TraversalProvider } from './TraversalProvider';

export interface TraversalExperienceProps {
  defaultLanguage?: Language;
  /** Jeux et quiz proposés dès l'entrée dans le tunnel. */
  activities?: TunnelActivity[];
  onActivitySelect?: (activity: TunnelActivity) => void;
  showControls?: boolean;
}

function ExperienceLayout({ activities, onActivitySelect, showControls }: TraversalExperienceProps) {
  const { t } = useLanguage();
  return (
    <AppShell
      nav={[
        { href: '#dashboard', label: t('nav.dashboard') },
        { href: '#timeline', label: t('nav.timeline') },
        ...(showControls === false ? [] : [{ href: '#controls', label: t('nav.controls') }]),
      ]}
      headerStatus={<span className="hidden sm:block"><StatusBadge /></span>}
      overlay={
        <>
          <TunnelOverlay />
          <EventToast />
        </>
      }
    >
      <TraversalDashboard activities={activities} onActivitySelect={onActivitySelect} showControls={showControls} />
    </AppShell>
  );
}

/**
 * Point d'entrée unique : providers + interface complète.
 * Dans App.tsx (avec l'accord du responsable intégration) :
 *   <TraversalExperience activities={[...]} />  (voir docs/ui-traversal.md)
 */
export function TraversalExperience({ defaultLanguage = 'fr', ...rest }: TraversalExperienceProps) {
  return (
    <LanguageProvider defaultLanguage={defaultLanguage}>
      <ThemeProvider>
        <TraversalProvider>
          <ExperienceLayout {...rest} />
        </TraversalProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
