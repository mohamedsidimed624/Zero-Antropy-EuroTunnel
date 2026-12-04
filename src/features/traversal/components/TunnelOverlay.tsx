import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../../hooks/useTheme';

/**
 * Transition plein écran quand le train entre dans le tunnel (balayage sombre)
 * ou en ressort (lueur douce, jamais un écran blanc).
 * Elle suit le thème, lui-même piloté par la position du train.
 */
export function TunnelOverlay() {
  const { isTunnel } = useTheme();
  const previous = useRef(isTunnel);
  const [active, setActive] = useState<{ direction: 'in' | 'out'; key: number } | null>(null);

  useEffect(() => {
    if (previous.current === isTunnel) return;
    previous.current = isTunnel;
    setActive({ direction: isTunnel ? 'in' : 'out', key: Date.now() });
    const id = window.setTimeout(() => setActive(null), 1500);
    return () => window.clearTimeout(id);
  }, [isTunnel]);

  if (!active) return null;
  return (
    <div
      key={active.key}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-50 ${active.direction === 'in' ? 'tr-tunnel-in' : 'tr-tunnel-out'}`}
    />
  );
}
