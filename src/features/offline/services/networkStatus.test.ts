import { describe, expect, it, vi } from 'vitest';

import { mockBrowserOnline, simulateConnectivityChange } from '../testUtils';
import { isBrowserOnline, subscribeToNetworkStatus } from './networkStatus';

describe('isBrowserOnline', () => {
  it.each([true, false])('reports navigator.onLine = %s', (onLine) => {
    mockBrowserOnline(onLine);

    expect(isBrowserOnline()).toBe(onLine);
  });
});

describe('subscribeToNetworkStatus', () => {
  it('notifies on both "offline" and "online" events', () => {
    const seen: boolean[] = [];
    const unsubscribe = subscribeToNetworkStatus(() => seen.push(isBrowserOnline()));

    simulateConnectivityChange(false);
    simulateConnectivityChange(true);
    unsubscribe();

    expect(seen).toEqual([false, true]);
  });

  it('stops notifying after unsubscribe', () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeToNetworkStatus(onChange);

    unsubscribe();
    simulateConnectivityChange(false);
    simulateConnectivityChange(true);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps other subscribers when one unsubscribes', () => {
    const first = vi.fn();
    const second = vi.fn();
    const unsubscribeFirst = subscribeToNetworkStatus(first);
    const unsubscribeSecond = subscribeToNetworkStatus(second);

    unsubscribeFirst();
    simulateConnectivityChange(false);
    unsubscribeSecond();

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
