import { LoaderCircle } from 'lucide-react';

import { useLanguage } from '@/features/language';

/** Full-height spinner shown while a lazily loaded page is downloaded. */
export function PageLoader() {
  const { t } = useLanguage();

  return (
    <div role="status" className="grid min-h-[50dvh] place-items-center">
      <LoaderCircle className="size-8 animate-spin text-accent" aria-hidden="true" />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}
