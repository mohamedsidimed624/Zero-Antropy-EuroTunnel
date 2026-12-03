import { vi } from 'vitest';

/** Test helper: sets what `navigator.onLine` reports, without firing any event. */
export function mockBrowserOnline(isOnline: boolean): void {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(isOnline);
}

/** Test helper: reproduces what the browser does when connectivity changes. */
export function simulateConnectivityChange(isOnline: boolean): void {
  mockBrowserOnline(isOnline);
  window.dispatchEvent(new Event(isOnline ? 'online' : 'offline'));
}
