import { CircleCheck, RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

import { Button, Card } from '@/components/ui';
import { useLanguage } from '@/features/language';

import { activateUpdate, watchForUpdates } from '../services/serviceWorkerUpdates';

/**
 * Registers the service worker and tells the user when:
 * - the app has been cached and can now run offline;
 * - a new version has been downloaded and is waiting to be activated.
 *
 * In `npm run dev` the service worker is disabled, so this renders nothing.
 */
export function PwaStatusToast() {
  const { t } = useLanguage();
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_scriptUrl, swRegistration) {
      setRegistration(swRegistration);
    },
    onRegisterError(error: unknown) {
      console.error('[pwa] Service worker registration failed', error);
    },
  });

  useEffect(
    () => (registration ? watchForUpdates(registration) : undefined),
    [registration],
  );

  if (!offlineReady && !needRefresh) return null;

  const dismiss = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  const Icon = needRefresh ? RefreshCw : CircleCheck;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-sm"
    >
      <Card className="flex items-center gap-3 p-4 shadow-xl shadow-black/20">
        <Icon className="size-5 shrink-0 text-accent" aria-hidden="true" />
        <p className="flex-1 text-sm">
          {needRefresh ? t('pwa.updateAvailable') : t('pwa.offlineReady')}
        </p>
        {needRefresh && (
          <Button size="sm" onClick={() => activateUpdate(registration, updateServiceWorker)}>
            {t('pwa.reload')}
          </Button>
        )}
        <Button variant="ghost" size="icon" onClick={dismiss} aria-label={t('pwa.dismiss')}>
          <X className="size-4" aria-hidden="true" />
        </Button>
      </Card>
    </div>
  );
}
