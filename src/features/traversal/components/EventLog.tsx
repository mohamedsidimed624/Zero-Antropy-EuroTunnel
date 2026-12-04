import { Card } from '../../../components/ui/Card';
import { EventIcon } from '../../../components/ui/Icons';
import { useLanguage } from '../../../hooks/useLanguage';
import { useTraversal } from '../../../hooks/useTraversal';
import type { TranslationKey } from '../../language';

/** Journal des événements reçus (les plus récents en haut). */
export function EventLog({ max = 8 }: { max?: number }) {
  const { t, language } = useLanguage();
  const { history } = useTraversal();
  const formatter = new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <Card title={t('timeline.history')}>
      {history.length === 0 ? (
        <p className="text-sm text-[color:var(--tr-muted)]">{t('timeline.emptyHistory')}</p>
      ) : (
        <ul className="space-y-2" aria-live="polite">
          {history.slice(0, max).map((event, i) => (
            <li
              key={`${event.timestamp}-${i}`}
              className={`flex items-center gap-3 rounded-xl border border-[color:var(--tr-border)] px-3 py-2 text-sm ${i === 0 ? 'tr-pop-in' : ''}`}
            >
              <EventIcon type={event.type} size={16} className="shrink-0 text-[color:var(--tr-accent)]" />
              <span className="min-w-0 flex-1 truncate font-medium">{t(`event.${event.type}.title` as TranslationKey)}</span>
              {event.source && (
                <span className="hidden text-xs text-[color:var(--tr-muted)] sm:inline">{event.source}</span>
              )}
              <time className="shrink-0 tabular-nums text-xs text-[color:var(--tr-muted)]" dateTime={new Date(event.timestamp).toISOString()}>
                {formatter.format(event.timestamp)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
