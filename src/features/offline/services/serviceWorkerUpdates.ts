/**
 * Detecting and applying new versions of the app. No React here.
 * See docs/offline/pwa.md for the service worker lifecycle.
 */
import { isBrowserOnline, subscribeToNetworkStatus } from './networkStatus';

export const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

/**
 * Browsers look for a new service worker mostly when a page is loaded. An app that stays open
 * (installed PWA brought back from the background) would keep the old version, so also ask when
 * the network returns, when the app becomes visible again and once an hour.
 *
 * Returns a function that stops watching.
 */
export function watchForUpdates(registration: ServiceWorkerRegistration): () => void {
  const check = () => {
    if (!isBrowserOnline()) return;
    // Rejects when the server cannot be reached: the next trigger tries again.
    registration.update().catch(() => undefined);
  };
  const checkWhenVisible = () => {
    if (document.visibilityState === 'visible') check();
  };

  const unsubscribe = subscribeToNetworkStatus(check);
  document.addEventListener('visibilitychange', checkWhenVisible);
  const timer = window.setInterval(check, UPDATE_CHECK_INTERVAL_MS);

  return () => {
    unsubscribe();
    document.removeEventListener('visibilitychange', checkWhenVisible);
    window.clearInterval(timer);
  };
}

/**
 * Switches to the waiting version, then reloads the page.
 *
 * `skipWaiting` comes from vite-plugin-pwa, which only reloads pages that were already controlled
 * when they registered the worker. The tab of a first visit is not, hence the listener here.
 */
export function activateUpdate(
  registration: ServiceWorkerRegistration | undefined,
  skipWaiting: () => Promise<void>,
  reload: () => void = () => window.location.reload(),
): void {
  // Another tab already activated the new version: nothing is waiting, reloading is enough.
  if (registration && !registration.waiting) {
    reload();
    return;
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => reload(), { once: true });
  void skipWaiting();
}
