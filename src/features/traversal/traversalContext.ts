import { createContext } from 'react';

import type { TraversalEvent, TraversalEventType } from '@/features/events';

import type { StageDefinition } from './stages';

export type JourneyStatus = 'idle' | 'moving' | 'inTunnel' | 'paused' | 'control' | 'done';

/** Photo de la position du train à un instant donné (calculée en continu). */
export interface LiveSnapshot {
  /** Position du train de 0 à 1. */
  position: number;
  /** Temps réel du voyage écoulé (s). */
  journeySeconds: number;
  /** true si le train roule vers la France (trajet retour). */
  goingBack: boolean;
  /** true si le train est en mouvement (simulation active et pas arrivé). */
  moving: boolean;
}

export interface TraversalContextValue {
  stages: readonly StageDefinition[];
  currentIndex: number;
  currentStage: StageDefinition | null;
  nextStage: StageDefinition | null;
  /** Progression par étapes, de 0 à 100. */
  progress: number;
  status: JourneyStatus;
  /** true tant que le train est entre les deux portails. */
  inTunnel: boolean;
  history: TraversalEvent[];
  lastEvent: TraversalEvent | null;
  shakeKey: number;
  isSimulating: boolean;
  /** Multiplicateur du temps réel : 1 = temps réel, 120 = 120 fois plus vite. */
  speed: number;
  autoLanguage: boolean;
  /** Lit la position exacte du train maintenant (à appeler dans une boucle d'animation). */
  getLive: () => LiveSnapshot;
  trigger: (type: TraversalEventType, payload?: Record<string, unknown>) => void;
  startSimulation: () => void;
  stopSimulation: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  setAutoLanguage: (value: boolean) => void;
}

export const TraversalContext = createContext<TraversalContextValue | null>(null);
