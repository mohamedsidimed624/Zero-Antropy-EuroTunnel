import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { mockBrowserOnline, simulateConnectivityChange } from '../testUtils';
import { useNetworkStatus } from './useNetworkStatus';

describe('useNetworkStatus', () => {
  it.each([true, false])('starts with the current browser state (online = %s)', (onLine) => {
    mockBrowserOnline(onLine);

    const { result } = renderHook(() => useNetworkStatus());

    expect(result.current.isOnline).toBe(onLine);
  });

  it('follows the connection being lost and restored', () => {
    mockBrowserOnline(true);
    const { result } = renderHook(() => useNetworkStatus());

    act(() => simulateConnectivityChange(false));
    expect(result.current.isOnline).toBe(false);

    act(() => simulateConnectivityChange(true));
    expect(result.current.isOnline).toBe(true);
  });

  it('returns the same object while the status does not change', () => {
    const { result, rerender } = renderHook(() => useNetworkStatus());
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });

  it('removes its event listeners on unmount', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useNetworkStatus());
    const added = add.mock.calls.filter(([type]) => type === 'online' || type === 'offline');

    unmount();

    expect(added.map(([type]) => type).sort()).toEqual(['offline', 'online']);
    for (const [type, listener] of added) {
      expect(remove).toHaveBeenCalledWith(type, listener);
    }
  });
});
