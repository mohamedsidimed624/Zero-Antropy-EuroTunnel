import { Button } from '../../../components/ui/Button';
import { PauseIcon, PlayIcon } from '../../../components/ui/Icons';
import { useLanguage } from '../../../hooks/useLanguage';
import { useTraversal } from '../../../hooks/useTraversal';

/**
 * Le bouton de simulation, seul : lancer la traversée, la mettre en pause, la reprendre.
 * Si la traversée est terminée, il la relance depuis le début.
 */
export function SimulationControls() {
  const { t } = useLanguage();
  const { isSimulating, startSimulation, stopSimulation } = useTraversal();

  return (
    <div id="controls" className="scroll-mt-24">
      {isSimulating ? (
        <Button variant="primary" icon={<PauseIcon size={16} />} onClick={stopSimulation}>
          {t('controls.stop')}
        </Button>
      ) : (
        <Button variant="primary" icon={<PlayIcon size={14} />} onClick={startSimulation}>
          {t('controls.start')}
        </Button>
      )}
    </div>
  );
}
