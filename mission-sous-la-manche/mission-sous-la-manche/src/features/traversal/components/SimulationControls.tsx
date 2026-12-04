import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EventIcon, PauseIcon, PlayIcon, ResetIcon, TrainIcon } from '../../../components/ui/Icons';
import { cn } from '../../../components/ui/cn';
import { useLanguage } from '../../../hooks/useLanguage';
import { useTraversal } from '../../../hooks/useTraversal';
import { TOTAL_JOURNEY_SECONDS } from '../stages';

/** 1 = temps réel ; 30 et 120 = accéléré pour les démos. */
const SPEEDS = [1, 30, 120];

/** Lancer / mettre en pause / réinitialiser la simulation + déclenchement manuel. */
export function SimulationControls() {
  const { t } = useLanguage();
  const {
    stages,
    currentIndex,
    isSimulating,
    speed,
    autoLanguage,
    startSimulation,
    stopSimulation,
    reset,
    setSpeed,
    setAutoLanguage,
    trigger,
  } = useTraversal();

  return (
    <Card id="controls" title={t('controls.title')} icon={<TrainIcon />} className="scroll-mt-24">
      <div className="flex flex-wrap items-center gap-2">
        {isSimulating ? (
          <Button variant="primary" icon={<PauseIcon size={16} />} onClick={stopSimulation}>
            {t('controls.stop')}
          </Button>
        ) : (
          <Button variant="primary" icon={<PlayIcon size={14} />} onClick={startSimulation}>
            {t('controls.start')}
          </Button>
        )}
        <Button variant="secondary" icon={<ResetIcon size={16} />} onClick={reset}>
          {t('controls.reset')}
        </Button>

        <div role="group" aria-label={t('controls.speed')} className="ml-auto flex items-center gap-1">
          <span className="mr-1 text-xs text-[color:var(--tr-muted)]">{t('controls.speed')}</span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={speed === s}
              onClick={() => setSpeed(s)}
              className={cn(
                'h-8 rounded-lg px-2.5 text-xs font-bold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)]',
                speed === s
                  ? 'bg-[var(--tr-accent-soft)] text-[color:var(--tr-accent)]'
                  : 'text-[color:var(--tr-muted)] hover:text-[color:var(--tr-text)]',
              )}
            >
              {s === 1 ? t('controls.realtime') : `×${s}`}
            </button>
          ))}
        </div>
      </div>

      {speed === 1 && (
        <p className="mt-3 text-xs text-[color:var(--tr-muted)]">
          {t('controls.speedHint', { min: Math.round(TOTAL_JOURNEY_SECONDS / 60) })}
        </p>
      )}

      {isSimulating && (
        <p className="mt-3 text-sm text-[color:var(--tr-accent)]" role="status">
          {t('controls.running')}
        </p>
      )}

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={autoLanguage}
          onChange={(e) => setAutoLanguage(e.target.checked)}
          className="h-4 w-4 accent-[var(--tr-accent)]"
        />
        {t('controls.autoLanguage')}
      </label>

      <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-[color:var(--tr-muted)]">
        {t('controls.manual')}
      </h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {stages.map((stage, i) => (
          <Button
            key={stage.type}
            size="sm"
            variant={i === currentIndex ? 'primary' : 'secondary'}
            icon={<EventIcon type={stage.type} size={14} />}
            onClick={() => trigger(stage.type)}
            className="justify-start"
          >
            <span className="truncate">{t(stage.titleKey)}</span>
          </Button>
        ))}
      </div>
    </Card>
  );
}
