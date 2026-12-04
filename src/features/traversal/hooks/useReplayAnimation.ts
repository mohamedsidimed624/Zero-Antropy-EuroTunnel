import { useEffect, useRef } from 'react';

/**
 * Rejoue une animation CSS (ex. 'tr-shake') sur un élément chaque fois que `trigger` change,
 * sans démonter le composant.
 */
export function useReplayAnimation<T extends HTMLElement>(className: string, trigger: unknown, durationMs = 1000) {
  const ref = useRef<T>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = ref.current;
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth; // force le navigateur à redémarrer l'animation
    el.classList.add(className);
    const id = window.setTimeout(() => el.classList.remove(className), durationMs);
    return () => window.clearTimeout(id);
  }, [trigger, className, durationMs]);

  return ref;
}
