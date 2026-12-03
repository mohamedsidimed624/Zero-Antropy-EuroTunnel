import { useLanguage } from '@/features/language';

import { NetworkStatusPanel } from './components/NetworkStatusPanel';

/** Demo page of the network status manager (route: /network-status, not in the navigation). */
export function NetworkStatusPage() {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">{t('network.label')}</h1>
      <NetworkStatusPanel />
    </div>
  );
}
