import type { ReactNode } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { CoffeeIcon, PlayIcon } from '../../../components/ui/Icons';
import { useLanguage } from '../../../hooks/useLanguage';
import { useTraversal } from '../../../hooks/useTraversal';

/**
 * Zone affichée pendant la pause familiale.
 * Le mini-jeu N'EST PAS développé ici : l'équipe du mini-jeu passe son composant en `children`.
 */
export function FamilyBreakPanel({ children }: { children?: ReactNode }) {
  const { t } = useLanguage();
  const { currentStage, isSimulating, startSimulation } = useTraversal();
  if (currentStage?.type !== 'familyBreak') return null;

  return (
    <Card
      title={t('break.title')}
      icon={<CoffeeIcon />}
      className="tr-pop-in border-[color:var(--tr-accent)]"
      actions={
        // Le train continue de rouler pendant la pause ; ce bouton ne sert que si la simulation est en pause.
        !isSimulating && (
          <Button size="sm" variant="primary" icon={<PlayIcon size={12} />} onClick={startSimulation}>
            {t('break.resume')}
          </Button>
        )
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
