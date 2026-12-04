import { useTraversal } from '../hooks/useTraversal';
import { useTraversalText } from '../hooks/useTraversalText';
import { Button } from '../ui/Button';
import { PauseIcon, PlayIcon } from '../ui/Icons';

/**
 * Le bouton de simulation, seul : lancer la traversée, la mettre en pause, la reprendre.
 * Si la traversée est terminée, il la relance depuis le début.
 */
export function SimulationControls() {
  const { t } = useTraversalText();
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
