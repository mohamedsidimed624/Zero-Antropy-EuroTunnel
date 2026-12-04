import type { TunnelActivity } from '../activities';
import { useReplayAnimation } from '../hooks/useReplayAnimation';
import { useTraversal } from '../hooks/useTraversal';
import { ActivityPicker } from './ActivityPicker';
import { CrossingMap } from './CrossingMap';
import { EventLog } from './EventLog';
import { LivePanel } from './LivePanel';
import { SimulationControls } from './SimulationControls';
import { StatusPanel } from './StatusPanel';
import { Timeline } from './Timeline';

export interface TraversalDashboardProps {
  /** Jeux et quiz proposés dès l'entrée dans le tunnel (par défaut : 3 emplacements réservés). */
  activities?: TunnelActivity[];
  /** Appelé quand l'utilisateur choisit une activité. */
  onActivitySelect?: (activity: TunnelActivity) => void;
  /** Masquer les contrôles de simulation (ex. en production). */
  showControls?: boolean;
}

/** Tableau de bord complet de la traversée. */
export function TraversalDashboard({
  activities,
  onActivitySelect,
  showControls = true,
}: TraversalDashboardProps) {
  const { shakeKey } = useTraversal();
  // Remous : tout le tableau de bord tremble légèrement.
  const shakeRef = useReplayAnimation<HTMLDivElement>('tr-shake', shakeKey, 900);

  return (
    <div ref={shakeRef} id="dashboard" className="scroll-mt-24 space-y-5">
      {/* Simulation en haut : accessible tout de suite */}
      {showControls && <SimulationControls />}
      <CrossingMap />
      <ActivityPicker activities={activities} onSelect={onActivitySelect} />
      <LivePanel />
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <StatusPanel />
          <EventLog />
        </div>
        <div className="min-w-0 lg:col-span-3">
          <Timeline />
        </div>
      </div>
    </div>
  );
}
