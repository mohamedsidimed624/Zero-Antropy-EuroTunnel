import type { ReactNode } from 'react';

import { useTraversal } from '../hooks/useTraversal';
import { useTraversalText } from '../hooks/useTraversalText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { CoffeeIcon, PlayIcon } from '../ui/Icons';

/**
 * Zone affichée à la pause familiale. Elle reste ouverte jusqu'à ce que la famille la ferme,
 * même si le train continue de rouler : la partie en cours n'est pas perdue.
 * Le mini-jeu N'EST PAS développé ici : il est passé en `children`.
 */
export function FamilyBreakPanel({ children, onClose }: { children?: ReactNode; onClose: () => void }) {
  const { t } = useTraversalText();
  const { isSimulating, startSimulation } = useTraversal();

  return (
    <Card
      title={t('break.title')}
      icon={<CoffeeIcon />}
      className="tr-pop-in border-[color:var(--tr-accent)]"
      actions={
        <div className="flex gap-2">
          {/* Le train continue de rouler pendant la pause ; ce bouton ne sert que si la simulation est en pause. */}
          {!isSimulating && (
            <Button size="sm" variant="primary" icon={<PlayIcon size={12} />} onClick={startSimulation}>
              {t('break.resume')}
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onClose}>
            {t('activities.close')}
          </Button>
        </div>
      }
    >
      {children ?? (
        <div className="flex min-h-32 items-center justify-center rounded-xl border-2 border-dashed border-[color:var(--tr-border)] p-6 text-center text-sm text-[color:var(--tr-muted)]">
          {t('break.text')}
        </div>
      )}
    </Card>
  );
}
