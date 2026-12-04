import { useState } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { GamepadIcon, QuizIcon } from '../ui/Icons';
import { cn } from '../ui/cn';
import { useTraversalText } from '../hooks/useTraversalText';
import { useTraversal } from '../hooks/useTraversal';
import { DEFAULT_ACTIVITIES, localize, type TunnelActivity } from '../activities';

export interface ActivityPickerProps {
  /** Les activités proposées (par défaut : 2 jeux + 1 quiz, emplacements réservés). */
  activities?: TunnelActivity[];
  /** Appelé quand l'utilisateur choisit une activité (utile pour les statistiques ou le jeu). */
  onSelect?: (activity: TunnelActivity) => void;
}

/**
 * Propose les activités dès que le train entre dans le tunnel.
 * - Entrée dans le tunnel : le choix apparaît (2 jeux + 1 quiz).
 * - L'utilisateur choisit : l'activité s'affiche à la place du choix.
 * - Sortie du tunnel : le choix disparaît, mais une activité en cours reste ouverte jusqu'à ce
 *   que la famille la ferme (la traversée simulée ne laisse que quelques secondes sous la mer).
 */
export function ActivityPicker({ activities = DEFAULT_ACTIVITIES, onSelect }: ActivityPickerProps) {
  const { t, language } = useTraversalText();
  const { inTunnel: trainInTunnel } = useTraversal();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  // Nouveau passage dans le tunnel : on repropose le choix, sauf si une activité est encore ouverte.
  // (Ajustement pendant le rendu : recommandé par React plutôt qu'un effet.)
  const [wasInTunnel, setWasInTunnel] = useState(trainInTunnel);
  if (wasInTunnel !== trainInTunnel) {
    setWasInTunnel(trainInTunnel);
    if (trainInTunnel) {
      if (dismissed) setSelectedId(null);
      setDismissed(false);
    }
  }

  const selected = activities.find((a) => a.id === selectedId) ?? null;

  if (!trainInTunnel && (!selected || dismissed)) return null;

  if (dismissed) {
    return (
      <div className="flex justify-center">
        <Button variant="secondary" size="sm" icon={<GamepadIcon size={14} />} onClick={() => setDismissed(false)}>
          {t('activities.reopen')}
        </Button>
      </div>
    );
  }

  // ——— Une activité est choisie : on l'affiche ———
  if (selected) {
    const name = localize(selected.title, language);
    const content =
      typeof selected.content === 'function'
        ? selected.content(() => setSelectedId(null))
        : selected.content;
    return (
      <Card
        title={name}
        icon={selected.kind === 'quiz' ? <QuizIcon /> : <GamepadIcon />}
        className="tr-pop-in"
        actions={
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setSelectedId(null)}>
              {t('activities.change')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDismissed(true)}>
              {t('activities.close')}
            </Button>
          </div>
        }
      >
        {content ?? (
          <div className="flex min-h-40 items-center justify-center rounded-xl border-2 border-dashed border-[color:var(--tr-border)] p-6 text-center text-sm text-[color:var(--tr-muted)]">
            {t('activities.placeholder', { name })}
          </div>
        )}
      </Card>
    );
  }

  // ——— Le choix proposé à l'entrée du tunnel ———
  return (
    <Card
      title={t('activities.title')}
      icon={<GamepadIcon />}
      className="tr-pop-in border-[color:var(--tr-accent)]"
      actions={
        <Button size="sm" variant="ghost" onClick={() => setDismissed(true)}>
          {t('activities.later')}
        </Button>
      }
    >
      <p className="mb-4 text-sm text-[color:var(--tr-muted)]">{t('activities.prompt')}</p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {activities.map((activity) => (
          <li key={activity.id}>
            <button
              type="button"
              onClick={() => {
                setSelectedId(activity.id);
                onSelect?.(activity);
              }}
              className={cn(
                'group flex h-full w-full flex-col items-start gap-2 rounded-xl border border-[color:var(--tr-border)] bg-[var(--tr-surface-2)] p-4 text-left outline-none',
                'hover:border-[color:var(--tr-accent)] focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)] active:scale-[0.99]',
              )}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--tr-accent-soft)] text-[color:var(--tr-accent)]">
                {activity.kind === 'quiz' ? <QuizIcon size={20} /> : <GamepadIcon size={20} />}
              </span>
              <span className="font-semibold">{localize(activity.title, language)}</span>
              <span className="text-sm text-[color:var(--tr-muted)]">{localize(activity.description, language)}</span>
              <span className="mt-auto pt-1 text-sm font-semibold text-[color:var(--tr-accent)]">
                {activity.kind === 'quiz' ? t('activities.startQuiz') : t('activities.play')} →
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
