/**
 * Framework-agnostic access to the browser connectivity state.
 * Usable from React (through `useNetworkStatus`) and from plain services.
 */

export function isBrowserOnline(): boolean {
  return navigator.onLine;
}

/** Calls `onChange` whenever the browser goes online or offline. Returns an unsubscribe function. */
export function subscribeToNetworkStatus(onChange: () => void): () => void {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);

  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}
