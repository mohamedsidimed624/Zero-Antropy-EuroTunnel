import { Badge, type BadgeTone } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import { EventIcon, MapIcon } from '../../../components/ui/Icons';
import { ProgressBar } from '../../../components/ui/ProgressBar';
import { useLanguage } from '../../../hooks/useLanguage';
import { useLiveJourney } from '../../../hooks/useLiveJourney';
import { useTheme } from '../../../hooks/useTheme';
import { useTraversal } from '../../../hooks/useTraversal';
import type { TranslationKey } from '../../language';
import type { JourneyStatus } from '../TraversalProvider';

const statusTone: Record<JourneyStatus, BadgeTone> = {
  idle: 'neutral',
  moving: 'accent',
  inTunnel: 'accent',
  paused: 'warning',
  control: 'warning',
  done: 'success',
};

/** Badge d'état réutilisable (aussi affiché dans l'en-tête). */
export function StatusBadge({ className }: { className?: string }) {
  const { status } = useTraversal();
  const { t } = useLanguage();
  return (
    <Badge tone={statusTone[status]} className={className}>
      {t(`status.${status}` as TranslationKey)}
    </Badge>
  );
}

/** Panneau « état du voyage » : étape en cours, suivante, progression. */
export function StatusPanel() {
  const { t, language } = useLanguage();
  const { isTunnel } = useTheme();
  const { currentStage, nextStage } = useTraversal();
  const live = useLiveJourney();

  return (
    <Card title={t('status.title')} icon={<MapIcon />} actions={<StatusBadge />}>
      <div key={currentStage?.type ?? 'idle'} className="tr-pop-in rounded-xl bg-[var(--tr-accent-soft)] p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-[color:var(--tr-muted)]">{t('status.current')}</p>
        <div className="mt-1 flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tr-accent)] text-[color:var(--tr-accent-contrast)]">
            <EventIcon type={currentStage?.type ?? 'departure'} size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-lg font-bold leading-tight">
              {currentStage ? t(currentStage.titleKey) : t('status.idle')}
            </p>
            {currentStage && (
              <p className="mt-0.5 text-sm text-[color:var(--tr-muted)]">{t(currentStage.descriptionKey)}</p>
            )}
          </div>
        </div>
      </div>

      <ProgressBar className="mt-4" value={live.percent} label={t('status.progress')} live={live.moving} />

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="col-span-2 rounded-xl border border-[color:var(--tr-border)] p-3">
          <dt className="text-xs text-[color:var(--tr-muted)]">{t('status.next')}</dt>
          <dd className="mt-0.5 flex items-center gap-2 font-semibold">
            {nextStage ? (
              <>
                <EventIcon type={nextStage.type} size={16} className="text-[color:var(--tr-accent)]" />
                {t(nextStage.titleKey)}
              </>
            ) : (
              t('status.none')
            )}
          </dd>
        </div>
        <div className="rounded-xl border border-[color:var(--tr-border)] p-3">
          <dt className="text-xs text-[color:var(--tr-muted)]">{t('status.theme')}</dt>
          <dd className="mt-0.5 font-semibold">{isTunnel ? t('theme.tunnel') : t('theme.day')}</dd>
        </div>
        <div className="rounded-xl border border-[color:var(--tr-border)] p-3">
          <dt className="text-xs text-[color:var(--tr-muted)]">{t('status.language')}</dt>
          <dd className="mt-0.5 font-semibold">{language === 'fr' ? 'Français' : 'English'}</dd>
        </div>
      </dl>
    </Card>
  );
}
