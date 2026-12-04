import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import { ClockIcon, EventIcon } from '../../../components/ui/Icons';
import { cn } from '../../../components/ui/cn';
import { useLanguage } from '../../../hooks/useLanguage';
import { useTraversal } from '../../../hooks/useTraversal';
import { stageStatus } from '../stages';

/**
 * Timeline interactive : événements passés, en cours, à venir.
 * Cliquer sur une étape la déclenche (pratique pour les démos).
 */
export function Timeline({ interactive = true }: { interactive?: boolean }) {
  const { t } = useLanguage();
  const { stages, currentIndex, trigger } = useTraversal();

  return (
    <Card id="timeline" title={t('timeline.title')} icon={<ClockIcon />} className="scroll-mt-24">
      <ol className="relative">
        {stages.map((stage, i) => {
          const status = stageStatus(i, currentIndex);
          const isLast = i === stages.length - 1;
          return (
            <li key={stage.type} className="relative flex gap-3 pb-1">
              {/* Ligne verticale */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-[19px] top-10 bottom-0 w-0.5',
                    status === 'past' ? 'bg-[var(--tr-accent)]' : 'bg-[var(--tr-border)]',
                  )}
                />
              )}
              <span
                className={cn(
                  'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2',
                  status === 'past' && 'border-[color:var(--tr-accent)] bg-[var(--tr-accent)] text-[color:var(--tr-accent-contrast)]',
                  status === 'current' && 'tr-pulse border-[color:var(--tr-accent)] bg-[var(--tr-surface)] text-[color:var(--tr-accent)]',
                  status === 'upcoming' && 'border-[color:var(--tr-border)] bg-[var(--tr-surface)] text-[color:var(--tr-muted)]',
                )}
              >
                <EventIcon type={stage.type} size={18} />
              </span>

              <button
                type="button"
                disabled={!interactive}
                onClick={() => trigger(stage.type)}
                aria-current={status === 'current' ? 'step' : undefined}
                title={interactive ? `${t('timeline.trigger')} : ${t(stage.titleKey)}` : undefined}
                className={cn(
                  'mb-3 flex min-w-0 flex-1 items-start justify-between gap-3 rounded-xl px-3 py-2 text-left outline-none',
                  'enabled:hover:bg-[var(--tr-accent-soft)] focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)]',
                  status === 'current' && 'tr-flash bg-[var(--tr-accent-soft)]',
                  status === 'upcoming' && 'opacity-70',
                )}
              >
                <span className="min-w-0">
                  <span className={cn('block font-semibold', status === 'current' && 'text-[color:var(--tr-accent)]')}>
                    {t(stage.titleKey)}
                  </span>
                  <span className="block text-sm text-[color:var(--tr-muted)]">{t(stage.descriptionKey)}</span>
                </span>
                <Badge
                  tone={status === 'current' ? 'accent' : status === 'past' ? 'success' : 'neutral'}
                  className="mt-0.5 shrink-0"
                >
                  {t(`timeline.${status}` as const)}
                </Badge>
              </button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
