import { Wifi, WifiOff } from 'lucide-react';

import { Badge } from '@/components/ui';
import { useLanguage } from '@/features/language';

import { useNetworkStatus } from '../hooks/useNetworkStatus';

/** Small pill showing whether the device is online. Announced to screen readers when it changes. */
export function NetworkStatusIndicator() {
  const { isOnline } = useNetworkStatus();
  const { t } = useLanguage();
  const Icon = isOnline ? Wifi : WifiOff;

  return (
    <Badge
      tone={isOnline ? 'success' : 'warning'}
      role="status"
      aria-live="polite"
      title={t('network.label')}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      <span>{isOnline ? t('network.online') : t('network.offline')}</span>
    </Badge>
  );
}
