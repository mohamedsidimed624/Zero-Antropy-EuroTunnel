import { useEffect, useRef } from 'react';
import { onTraversalEvent, type AnyTraversalEventType, type TraversalEvent } from '../features/events';

/**
 * Réagit à un ou plusieurs événements de la traversée depuis n'importe quel composant.
 *
 * @example
 * useTraversalEvent('familyBreak', () => openMiniGame());
 */
export function useTraversalEvent(
  types: AnyTraversalEventType | AnyTraversalEventType[],
  handler: (event: TraversalEvent) => void,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  const key = Array.isArray(types) ? types.join(',') : types;

  useEffect(() => {
    const wanted = new Set(key.split(','));
    return onTraversalEvent((event) => {
      if (wanted.has(event.type)) handlerRef.current(event);
    });
  }, [key]);
}
