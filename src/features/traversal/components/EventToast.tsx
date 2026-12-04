import { useEffect, useState } from 'react';

import type { TraversalEvent } from '@/features/events';

import { EventIcon } from '../ui/Icons';
import { useTraversalText } from '../hooks/useTraversalText';
import { useTraversal } from '../hooks/useTraversal';
import type { TranslationKey } from '../data/translations';

/** Notification brève affichée à chaque nouvel événement. */
export function EventToast({ durationMs = 3500 }: { durationMs?: number }) {
  const { t } = useTraversalText();
  const { lastEvent } = useTraversal();
  const [expired, setExpired] = useState<TraversalEvent | null>(null);

  useEffect(() => {
    if (!lastEvent) return;
    const id = window.setTimeout(() => setExpired(lastEvent), durationMs);
    return () => window.clearTimeout(id);
  }, [lastEvent, durationMs]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 sm:bottom-6 sm:justify-end sm:px-6"
    >
      {lastEvent && lastEvent !== expired && (
        <div
          key={lastEvent.timestamp}
          className="tr-pop-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-[color:var(--tr-border)] bg-[var(--tr-surface)] p-4 shadow-[var(--tr-shadow)]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--tr-accent-soft)] text-[color:var(--tr-accent)]">
            <EventIcon type={lastEvent.type} size={18} />
          </span>
          <div className="min-w-0">
            <p className="font-semibold">{t(`event.${lastEvent.type}.title` as TranslationKey)}</p>
            <p className="text-sm text-[color:var(--tr-muted)]">{t(`event.${lastEvent.type}.desc` as TranslationKey)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
