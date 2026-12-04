import { useEffect, useState } from 'react';
import {
  TERMINAL_SPEED_KMH,
  TOTAL_JOURNEY_SECONDS,
  TUNNEL_SPEED_KMH,
  depthAt,
  isInTunnel,
  kmAt,
} from '../features/traversal/stages';
import { useTraversal } from './useTraversal';

export interface LiveJourney {
  position: number;
  inTunnel: boolean;
  goingBack: boolean;
  moving: boolean;
  journeySeconds: number;
  remainingSeconds: number;
  /** Progression du voyage en temps, de 0 à 100. */
  percent: number;
  km: number;
  speedKmh: number;
  depthM: number;
}

/**
 * Position du train en temps réel.
 * Pendant la simulation, le composant est redessiné à chaque image (≈60 fois / s).
 */
export function useLiveJourney(): LiveJourney {
  const { getLive, isSimulating, currentIndex } = useTraversal();
  const [, setFrame] = useState(0);

  useEffect(() => {
    if (!isSimulating) return;
    let id = 0;
    const loop = () => {
      setFrame((f) => (f + 1) % 1_000_000);
      id = window.requestAnimationFrame(loop);
    };
    id = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(id);
  }, [isSimulating]);

  // currentIndex est lu pour redessiner aussi après un déclenchement manuel.
  void currentIndex;
  const live = getLive();
  const inTunnel = isInTunnel(live.position);

  return {
    ...live,
    inTunnel,
    remainingSeconds: Math.max(0, TOTAL_JOURNEY_SECONDS - live.journeySeconds),
    percent: Math.round((live.journeySeconds / TOTAL_JOURNEY_SECONDS) * 100),
    km: kmAt(live.position),
    speedKmh: live.moving ? (inTunnel ? TUNNEL_SPEED_KMH : TERMINAL_SPEED_KMH) : 0,
    depthM: depthAt(live.position),
  };
}
