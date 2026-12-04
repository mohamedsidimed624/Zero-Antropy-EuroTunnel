import { type AnyTraversalEventType, type TraversalEvent, isTraversalEvent } from './types';

/**
 * Bus d'événements de la traversée.
 *
 * Il repose sur un CustomEvent du navigateur ("traversal:event") : n'importe
 * quelle partie du projet peut déclencher un événement SANS importer React,
 * et l'interface réagit automatiquement.
 */
export const TRAVERSAL_DOM_EVENT = 'traversal:event';

export function emitTraversalEvent(
  type: AnyTraversalEventType,
  options: { payload?: Record<string, unknown>; source?: string } = {},
): TraversalEvent {
  const event: TraversalEvent = {
    type,
    payload: options.payload,
    source: options.source ?? 'app',
    timestamp: Date.now(),
  };
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<TraversalEvent>(TRAVERSAL_DOM_EVENT, { detail: event }));
  }
  return event;
}

/** S'abonne aux événements. Retourne une fonction de désabonnement. */
export function onTraversalEvent(listener: (event: TraversalEvent) => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<unknown>).detail;
    if (isTraversalEvent(detail)) listener(detail);
  };
  window.addEventListener(TRAVERSAL_DOM_EVENT, handler);
  return () => window.removeEventListener(TRAVERSAL_DOM_EVENT, handler);
}

/**
 * Pont Service Worker → interface.
 * Le Service Worker n'a qu'à faire :
 *   client.postMessage({ channel: 'traversal', type: 'enterTunnel' })
 * Ce pont relaie le message sur le bus. Il ne modifie pas le Service Worker.
 */
export function connectServiceWorkerBridge(): () => void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return () => undefined;
  const handler = (e: MessageEvent) => {
    const data = e.data as { channel?: string; type?: AnyTraversalEventType; payload?: Record<string, unknown> };
    if (data?.channel !== 'traversal' || !data.type) return;
    emitTraversalEvent(data.type, { payload: data.payload, source: 'service-worker' });
  };
  try {
    navigator.serviceWorker.addEventListener('message', handler);
    return () => navigator.serviceWorker.removeEventListener('message', handler);
  } catch {
    // Contexte où le Service Worker est indisponible (iframe sandbox, navigation privée...).
    return () => undefined;
  }
}

/** Expose window.traversal.emit('enterTunnel') pour les démos dans la console. */
export function attachDebugApi(): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const w = window as unknown as { traversal?: { emit: typeof emitTraversalEvent } };
  w.traversal = { emit: (type, options) => emitTraversalEvent(type, { source: 'console', ...options }) };
  return () => {
    delete w.traversal;
  };
}
