import { useEffect, useRef } from 'react';
import { onTraversalEvent } from './eventBus';
import type { AnyTraversalEventType, TraversalEvent } from './types';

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
  useEffect(() => {
    handlerRef.current = handler;
  });
  const key = Array.isArray(types) ? types.join(',') : types;

  useEffect(() => {
    const wanted = new Set(key.split(','));
    return onTraversalEvent((event) => {
      if (wanted.has(event.type)) handlerRef.current(event);
    });
  }, [key]);
}
