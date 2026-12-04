import { ArrowLeft } from 'lucide-react';

import { MUSEUM_INTEGRATION } from '@/constants';
import { useLanguage } from '@/features/language';

const PILL = 'inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold';

/** "Back to the museum": a link once an address is configured, otherwise announced but inactive. */
export function MuseumReturn() {
  const { t } = useLanguage();
  const { museumUrl } = MUSEUM_INTEGRATION;
  const content = (
    <>
      <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
      {t('home.backToMuseum')}
    </>
  );

  // A plain link: the museum is outside this router.
  if (museumUrl) {
    return (
      <a href={museumUrl} className={`${PILL} border-white/30 transition-colors hover:bg-white/10`}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" disabled className={`${PILL} border-white/15 text-slate-400`}>
      {content}
      <span className="sr-only text-xs font-normal sm:not-sr-only">· {t('common.comingSoon')}</span>
    </button>
  );
}
