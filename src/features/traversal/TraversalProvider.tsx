import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';

import { useTheme } from '@/contexts/theme';
import {
  attachDebugApi,
  connectServiceWorkerBridge,
  emitTraversalEvent,
  onTraversalEvent,
  type TraversalEvent,
  type TraversalEventType,
} from '@/features/events';
import { useLanguage } from '@/features/language';

import { STAGES, isInTunnel, secondsBeforeStage, stageIndexOf, type StageDefinition } from './stages';
import {
  TraversalContext,
  type JourneyStatus,
  type LiveSnapshot,
  type TraversalContextValue,
} from './traversalContext';

interface TraversalState {
  /** Index de l'étape en cours dans STAGES (-1 = pas encore parti). */
  currentIndex: number;
  history: TraversalEvent[];
  lastEvent: TraversalEvent | null;
  /** Incrémenté à chaque remous : sert de clé pour rejouer l'animation. */
  shakeKey: number;
}

const initialState: TraversalState = { currentIndex: -1, history: [], lastEvent: null, shakeKey: 0 };

function reducer(state: TraversalState, event: TraversalEvent): TraversalState {
  if (event.type === 'reset') return { ...initialState, lastEvent: event, shakeKey: state.shakeKey };
  return {
    currentIndex: stageIndexOf(event.type),
    history: [event, ...state.history].slice(0, 30),
    lastEvent: event,
    shakeKey: event.type === 'turbulence' ? state.shakeKey + 1 : state.shakeKey,
  };
}

function computeStatus(stage: StageDefinition | null, inTunnel: boolean): JourneyStatus {
  if (!stage) return 'idle';
  if (stage.type === 'frenchReturn') return 'done';
  if (inTunnel) return 'inTunnel';
  if (stage.type === 'familyBreak') return 'paused';
  if (stage.type === 'ukCheck') return 'control';
  return 'moving';
}

export interface TraversalProviderProps {
  children: ReactNode;
  /** Relaie les messages du Service Worker vers le bus (défaut : true). */
  listenToServiceWorker?: boolean;
  /** Expose window.traversal.emit(...) pour les démos (défaut : true). */
  exposeDebugApi?: boolean;
  /** Vitesse de simulation au démarrage (défaut : 120, soit environ 40 s pour tout le voyage). */
  defaultSpeed?: number;
}

export function TraversalProvider({
  children,
  listenToServiceWorker = true,
  exposeDebugApi = true,
  defaultSpeed = 120,
}: TraversalProviderProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [isSimulating, setIsSimulating] = useState(false);
  const [speed, setSpeedState] = useState(defaultSpeed);
  const [autoLanguage, setAutoLanguage] = useState(true);
  const { setTheme, setLocked } = useTheme();
  const [inTunnel, setInTunnel] = useState(false);
  const { setLanguage } = useLanguage();

  // ——— Horloge du trajet (refs : lues 60 fois par seconde sans re-rendu) ———
  const indexRef = useRef(-1);
  const simulatingRef = useRef(false);
  const speedRef = useRef(defaultSpeed);
  const autoLanguageRef = useRef(autoLanguage);
  useEffect(() => {
    autoLanguageRef.current = autoLanguage;
  }, [autoLanguage]);
  /** Secondes réelles déjà parcourues dans l'étape + instant où l'horloge a repris. */
  const clock = useRef<{ elapsed: number; resumedAt: number | null }>({ elapsed: 0, resumedAt: null });

  const stageElapsed = useCallback((now: number) => {
    const c = clock.current;
    return c.elapsed + (c.resumedAt === null ? 0 : ((now - c.resumedAt) / 1000) * speedRef.current);
  }, []);

  const getLive = useCallback((): LiveSnapshot => {
    const index = indexRef.current;
    if (index < 0) return { position: 0, journeySeconds: 0, goingBack: false, moving: false };
    const current = STAGES[index];
    const next = STAGES[index + 1];
    if (!next) {
      return { position: current.mapPosition, journeySeconds: secondsBeforeStage(index), goingBack: false, moving: false };
    }
    const elapsed = Math.min(stageElapsed(performance.now()), current.legSeconds);
    const fraction = current.legSeconds > 0 ? elapsed / current.legSeconds : 1;
    return {
      position: current.mapPosition + (next.mapPosition - current.mapPosition) * fraction,
      journeySeconds: secondsBeforeStage(index) + elapsed,
      goingBack: next.mapPosition < current.mapPosition,
      moving: simulatingRef.current,
    };
  }, [stageElapsed]);

  // ——— Thème piloté par la POSITION du train ———
  // Dans le tunnel : thème sombre imposé et verrouillé. En surface pendant le voyage : thème clair.
  // null = pas de voyage en cours, le thème choisi par le passager n'est pas touché.
  const wasInTunnel = useRef<boolean | null>(null);
  const syncThemeWithPosition = useCallback(
    (position: number) => {
      const inside = isInTunnel(position);
      if (inside === wasInTunnel.current) return;
      wasInTunnel.current = inside;
      setInTunnel(inside);
      setLocked(inside);
      setTheme(inside ? 'dark' : 'light');
    },
    [setLocked, setTheme],
  );
  const releaseTheme = useCallback(() => {
    if (wasInTunnel.current) setTheme('light');
    wasInTunnel.current = null;
    setInTunnel(false);
    setLocked(false);
  }, [setLocked, setTheme]);
  // En quittant la page, le bouton de thème redevient libre.
  useEffect(() => () => setLocked(false), [setLocked]);

  // ——— Réception des événements ———
  useEffect(() => {
    return onTraversalEvent((event) => {
      dispatch(event);
      // L'horloge de l'étape repart de zéro à chaque événement.
      clock.current = { elapsed: 0, resumedAt: simulatingRef.current ? performance.now() : null };
      if (event.type === 'reset') {
        indexRef.current = -1;
        simulatingRef.current = false;
        clock.current = { elapsed: 0, resumedAt: null };
        setIsSimulating(false);
        releaseTheme();
        return;
      }
      indexRef.current = stageIndexOf(event.type);
      syncThemeWithPosition(STAGES[indexRef.current].mapPosition);
      if (event.type === 'ukCheck' && autoLanguageRef.current) setLanguage('en');
      if (event.type === 'frenchReturn' && autoLanguageRef.current) setLanguage('fr');
    });
  }, [setLanguage, releaseTheme, syncThemeWithPosition]);

  useEffect(() => (listenToServiceWorker ? connectServiceWorkerBridge() : undefined), [listenToServiceWorker]);
  useEffect(() => (exposeDebugApi ? attachDebugApi() : undefined), [exposeDebugApi]);

  // ——— Boucle temps réel de la simulation ———
  // À chaque image : on calcule la position du train, on met le thème à jour,
  // et on déclenche l'événement suivant dès que le train atteint son point.
  useEffect(() => {
    if (!isSimulating) return;
    let frame = 0;
    const tick = () => {
      const index = indexRef.current;
      const current = STAGES[index];
      const next = STAGES[index + 1];
      if (!current || !next) {
        simulatingRef.current = false;
        setIsSimulating(false);
        return;
      }
      syncThemeWithPosition(getLive().position);
      if (stageElapsed(performance.now()) >= current.legSeconds) {
        emitTraversalEvent(next.type, { source: 'simulation' });
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [isSimulating, getLive, stageElapsed, syncThemeWithPosition]);

  // ——— Actions ———
  const trigger = useCallback(
    (type: TraversalEventType, payload?: Record<string, unknown>) =>
      void emitTraversalEvent(type, { payload, source: 'ui' }),
    [],
  );

  const reset = useCallback(() => void emitTraversalEvent('reset', { source: 'ui' }), []);

  const startSimulation = useCallback(() => {
    const finished = indexRef.current >= STAGES.length - 1;
    if (finished) emitTraversalEvent('reset', { source: 'simulation' });
    simulatingRef.current = true;
    setIsSimulating(true);
    if (indexRef.current < 0) {
      emitTraversalEvent('departure', { source: 'simulation' });
    } else {
      clock.current.resumedAt = performance.now(); // reprise après une pause
    }
  }, []);

  const stopSimulation = useCallback(() => {
    clock.current = { elapsed: stageElapsed(performance.now()), resumedAt: null };
    simulatingRef.current = false;
    setIsSimulating(false);
  }, [stageElapsed]);

  const setSpeed = useCallback(
    (value: number) => {
      // On « encaisse » le temps déjà écoulé à l'ancienne vitesse avant de changer.
      const now = performance.now();
      const running = clock.current.resumedAt !== null;
      clock.current = { elapsed: stageElapsed(now), resumedAt: running ? now : null };
      speedRef.current = value;
      setSpeedState(value);
    },
    [stageElapsed],
  );

  const value = useMemo<TraversalContextValue>(() => {
    const currentStage = state.currentIndex >= 0 ? STAGES[state.currentIndex] : null;
    return {
      stages: STAGES,
      currentIndex: state.currentIndex,
      currentStage,
      nextStage: STAGES[state.currentIndex + 1] ?? null,
      progress: Math.round(((state.currentIndex + 1) / STAGES.length) * 100),
      status: computeStatus(currentStage, inTunnel),
      inTunnel,
      history: state.history,
      lastEvent: state.lastEvent,
      shakeKey: state.shakeKey,
      isSimulating,
      speed,
      autoLanguage,
      getLive,
      trigger,
      startSimulation,
      stopSimulation,
      reset,
      setSpeed,
      setAutoLanguage,
    };
  }, [state, inTunnel, isSimulating, speed, autoLanguage, getLive, trigger, startSimulation, stopSimulation, reset, setSpeed]);

  return <TraversalContext.Provider value={value}>{children}</TraversalContext.Provider>;
}
