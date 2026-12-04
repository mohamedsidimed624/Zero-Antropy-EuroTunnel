import { Card } from '../../../components/ui/Card';
import { cn } from '../../../components/ui/cn';
import { useLanguage } from '../../../hooks/useLanguage';
import { useLiveJourney } from '../../../hooks/useLiveJourney';
import { ROUTE_TOTAL_KM } from '../stages';

function formatDuration(totalSeconds: number): string {
  const s = Math.floor(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Données du trajet en direct : temps, position, vitesse, profondeur, arrivée. */
export function LivePanel() {
  const { t, language } = useLanguage();
  const live = useLiveJourney();
  const number = new Intl.NumberFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

  const stateLabel = live.moving ? t('live.on') : live.journeySeconds > 0 ? t('live.paused') : t('live.waiting');

  const metrics = [
    { label: t('live.elapsed'), value: formatDuration(live.journeySeconds) },
    {
      label: t('live.position'),
      value: t('live.positionValue', { km: number.format(live.km), total: number.format(ROUTE_TOTAL_KM) }),
    },
    { label: t('live.speed'), value: `${live.speedKmh} km/h` },
    {
      label: t('live.depth'),
      value: live.depthM > 0.5 ? t('live.depthValue', { m: Math.round(live.depthM) }) : t('live.surface'),
    },
    { label: t('live.eta'), value: formatDuration(live.remainingSeconds) },
  ];

  return (
    <Card
      title={t('live.title')}
      icon={
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          {live.moving && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--tr-accent)] opacity-40" />}
          <span className={cn('relative inline-flex h-2.5 w-2.5 rounded-full', live.moving ? 'bg-[var(--tr-accent)]' : 'bg-[var(--tr-muted)]')} />
        </span>
      }
      actions={<span className="text-xs font-medium text-[color:var(--tr-muted)]">{stateLabel}</span>}
    >
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-[color:var(--tr-border)] p-3">
            <dt className="text-xs text-[color:var(--tr-muted)]">{m.label}</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums leading-tight">{m.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
