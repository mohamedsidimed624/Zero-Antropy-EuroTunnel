import type { TraversalEventType } from '../events/types';
import type { TranslationKey } from '../language/translations';

/**
 * Le trajet est mesuré par une position p de 0 à 1 :
 *   0 → TUNNEL_START : surface, côté France (terminal de Coquelles)
 *   TUNNEL_START → TUNNEL_END : dans le tunnel, sous la Manche
 *   TUNNEL_END → 1 : surface, côté Royaume-Uni (terminal de Folkestone)
 * Le thème sombre dépend UNIQUEMENT de cette position : tant que le train
 * est dans le tunnel, l'écran reste sombre.
 */
export const TUNNEL_START = 0.12;
export const TUNNEL_END = 0.88;

/** Longueurs utilisées pour l'affichage en km. */
export const ROUTE_KM = { franceSurface: 3, tunnel: 50.5, ukSurface: 3 } as const;
export const ROUTE_TOTAL_KM = ROUTE_KM.franceSurface + ROUTE_KM.tunnel + ROUTE_KM.ukSurface;
/** Profondeur maximale du tunnel sous le niveau de la mer (m). */
export const MAX_DEPTH_M = 75;
/** Vitesse de la navette dans le tunnel et sur les terminaux (km/h). */
export const TUNNEL_SPEED_KMH = 140;
export const TERMINAL_SPEED_KMH = 30;

export function isInTunnel(position: number): boolean {
  return position >= TUNNEL_START && position < TUNNEL_END;
}

export type Side = 'fr' | 'tunnel' | 'uk';

export function sideOf(position: number): Side {
  if (position < TUNNEL_START) return 'fr';
  if (position < TUNNEL_END) return 'tunnel';
  return 'uk';
}

/** Kilomètre depuis Coquelles pour une position p. */
export function kmAt(position: number): number {
  const { franceSurface, tunnel, ukSurface } = ROUTE_KM;
  if (position <= TUNNEL_START) return (position / TUNNEL_START) * franceSurface;
  if (position <= TUNNEL_END) {
    return franceSurface + ((position - TUNNEL_START) / (TUNNEL_END - TUNNEL_START)) * tunnel;
  }
  return franceSurface + tunnel + ((position - TUNNEL_END) / (1 - TUNNEL_END)) * ukSurface;
}

/** Profondeur sous la mer (m) : 0 en surface, maximale au milieu du tunnel. */
export function depthAt(position: number): number {
  if (!isInTunnel(position)) return 0;
  const t = (position - TUNNEL_START) / (TUNNEL_END - TUNNEL_START);
  return MAX_DEPTH_M * 4 * t * (1 - t);
}

export interface StageDefinition {
  type: TraversalEventType;
  /** Position du train quand l'événement se produit (0 → 1). */
  mapPosition: number;
  /**
   * Temps RÉEL (en secondes) pour aller de cette étape à la suivante.
   * La simulation peut l'accélérer (vitesse ×30, ×120...).
   */
  legSeconds: number;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
}

const stage = (type: TraversalEventType, mapPosition: number, legSeconds: number): StageDefinition => ({
  type,
  mapPosition,
  legSeconds,
  titleKey: `event.${type}.title` as TranslationKey,
  descriptionKey: `event.${type}.desc` as TranslationKey,
});

/**
 * Ordre logique de la traversée.
 * Chaque événement se déclenche quand le train ATTEINT sa position.
 */
export const STAGES: readonly StageDefinition[] = [
  stage('departure', 0.02, 150), // départ du terminal, 2 min 30 jusqu'aux remous
  stage('turbulence', 0.08, 90), // remous avant le portail, 1 min 30
  stage('enterTunnel', TUNNEL_START, 10), // portail France
  stage('familyBreak', TUNNEL_START + 0.002, 2030), // pause familiale proposée dès l'entrée, puis 34 min jusqu'au portail UK
  stage('exitTunnel', TUNNEL_END, 240), // portail UK, 4 min jusqu'au contrôle
  stage('ukCheck', 0.96, 2100), // contrôle à Folkestone, puis 35 min de retour
  stage('frenchReturn', 0.02, 0), // de retour au terminal français
];

/** Durée réelle totale du voyage (s). */
export const TOTAL_JOURNEY_SECONDS = STAGES.reduce((sum, s) => sum + s.legSeconds, 0);

/** Temps réel écoulé (s) au moment où l'étape `index` commence. */
export function secondsBeforeStage(index: number): number {
  let total = 0;
  for (let i = 0; i < index; i += 1) total += STAGES[i].legSeconds;
  return total;
}

export function stageIndexOf(type: TraversalEventType): number {
  return STAGES.findIndex((s) => s.type === type);
}

export type StageStatus = 'past' | 'current' | 'upcoming';

export function stageStatus(index: number, currentIndex: number): StageStatus {
  if (index < currentIndex) return 'past';
  if (index === currentIndex) return 'current';
  return 'upcoming';
}
