import { useMemo, useSyncExternalStore } from 'react';

import type { NetworkStatus } from '@/types';

import { isBrowserOnline, subscribeToNetworkStatus } from '../services/networkStatus';

/** Live connectivity state. No provider needed: every caller subscribes to the same browser events. */
export function useNetworkStatus(): NetworkStatus {
  const isOnline = useSyncExternalStore(subscribeToNetworkStatus, isBrowserOnline);

  return useMemo(() => ({ isOnline }), [isOnline]);
}
