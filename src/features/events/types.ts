/**
 * Types partagés des événements de la traversée.
 * Ce fichier est la source de vérité : les autres équipes (Service Worker,
 * mini-jeu, intégration) doivent utiliser ces noms d'événements.
 */

/** Événements qui font avancer la traversée, dans l'ordre logique du voyage. */
import type { TraversalEventType } from '@/types';

export type { TraversalEventType };

export const TRAVERSAL_EVENT_TYPES = [
  'departure',
  'turbulence',
  'enterTunnel',
  'familyBreak',
  'exitTunnel',
  'ukCheck',
  'frenchReturn',
] as const satisfies readonly TraversalEventType[];

/** Événements de contrôle (ne correspondent pas à une étape de la timeline). */
export type ControlEventType = 'reset';

export type AnyTraversalEventType = TraversalEventType | ControlEventType;

export interface TraversalEvent<T extends AnyTraversalEventType = AnyTraversalEventType> {
  type: T;
  /** Données libres envoyées par l'émetteur (ex. intensité des remous). */
  payload?: Record<string, unknown>;
  /** Horodatage en millisecondes (Date.now()). */
  timestamp: number;
  /** Qui a déclenché l'événement : 'simulation', 'service-worker', 'game', 'ui'... */
  source?: string;
}

export function isTraversalEventType(value: unknown): value is TraversalEventType {
  return typeof value === 'string' && (TRAVERSAL_EVENT_TYPES as readonly string[]).includes(value);
}

export function isTraversalEvent(value: unknown): value is TraversalEvent {
  if (!value || typeof value !== 'object') return false;
  const v = value as { type?: unknown; timestamp?: unknown };
  return (isTraversalEventType(v.type) || v.type === 'reset') && typeof v.timestamp === 'number';
}
