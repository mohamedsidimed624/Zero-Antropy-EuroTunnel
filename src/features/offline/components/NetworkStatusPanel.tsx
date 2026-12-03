import { Wifi, WifiOff } from 'lucide-react';

import { Card, cn } from '@/components/ui';
import { useLanguage } from '@/features/language';

import { NETWORK_STATUS_STRINGS } from '../data/strings';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

interface NetworkStatusPanelProps {
  className?: string;
}

/**
 * Detailed view of the browser connectivity state, with its limitation spelled out.
 *
 * Not a live region on purpose: the header's `NetworkStatusIndicator` already announces
 * changes to screen readers, and a second one would announce them twice.
 */
export function NetworkStatusPanel({ className }: NetworkStatusPanelProps) {
  const { isOnline } = useNetworkStatus();
  const { language, t } = useLanguage();
  const strings = NETWORK_STATUS_STRINGS[language];
  const Icon = isOnline ? Wifi : WifiOff;

  return (
    <Card className={cn('space-y-4', className)}>
      <div className="flex items-center gap-4">
        <span
          className={cn(
            'grid size-14 shrink-0 place-items-center rounded-2xl',
            isOnline ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning',
          )}
        >
          <Icon className="size-7" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xl font-semibold">
            {isOnline ? t('network.online') : t('network.offline')}
          </p>
          <p className="text-sm text-fg-muted">
            {isOnline ? strings.onlineDetail : strings.offlineDetail}
          </p>
        </div>
      </div>
      <p className="border-t border-line pt-4 text-xs text-fg-muted">{strings.limitation}</p>
    </Card>
  );
}
