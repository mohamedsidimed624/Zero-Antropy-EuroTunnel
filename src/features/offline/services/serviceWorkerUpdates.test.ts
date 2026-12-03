import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { mockBrowserOnline, simulateConnectivityChange } from '../testUtils';
import {
  activateUpdate,
  UPDATE_CHECK_INTERVAL_MS,
  watchForUpdates,
} from './serviceWorkerUpdates';

function fakeRegistration(waiting: object | null = null) {
  const update = vi.fn(() => Promise.resolve());
  const registration = { update, waiting } as unknown as ServiceWorkerRegistration;
  return { registration, update };
}

function setVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('watchForUpdates', () => {
  let stop: (() => void) | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
    mockBrowserOnline(true);
  });
  afterEach(() => {
    stop?.();
    vi.useRealTimers();
  });

  it('checks when the network returns, not when it is lost', () => {
    const { registration, update } = fakeRegistration();
    stop = watchForUpdates(registration);

    simulateConnectivityChange(false);
    expect(update).not.toHaveBeenCalled();

    simulateConnectivityChange(true);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('checks when the app becomes visible again', () => {
    const { registration, update } = fakeRegistration();
    stop = watchForUpdates(registration);

    setVisibility('hidden');
    expect(update).not.toHaveBeenCalled();

    setVisibility('visible');
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('checks every hour while online only', () => {
    const { registration, update } = fakeRegistration();
    stop = watchForUpdates(registration);

    vi.advanceTimersByTime(UPDATE_CHECK_INTERVAL_MS);
    expect(update).toHaveBeenCalledTimes(1);

    mockBrowserOnline(false);
    vi.advanceTimersByTime(UPDATE_CHECK_INTERVAL_MS);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('survives an unreachable server', async () => {
    const { registration, update } = fakeRegistration();
    update.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
    stop = watchForUpdates(registration);

    // An unhandled rejection would fail the test run.
    simulateConnectivityChange(true);
    await vi.advanceTimersByTimeAsync(UPDATE_CHECK_INTERVAL_MS);

    expect(update).toHaveBeenCalledTimes(2);
  });

  it('stops every trigger once cleaned up', () => {
    const { registration, update } = fakeRegistration();
    watchForUpdates(registration)();

    simulateConnectivityChange(true);
    setVisibility('visible');
    vi.advanceTimersByTime(UPDATE_CHECK_INTERVAL_MS);

    expect(update).not.toHaveBeenCalled();
  });
});

describe('activateUpdate', () => {
  let container: EventTarget;

  // jsdom has no service worker support.
  beforeEach(() => {
    container = new EventTarget();
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: container });
  });
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'serviceWorker');
  });

  it.each([
    ['a waiting version', fakeRegistration({}).registration],
    ['no registration known yet', undefined],
  ])('with %s: skips waiting, then reloads once the new worker takes over', (_, registration) => {
    const skipWaiting = vi.fn(() => Promise.resolve());
    const reload = vi.fn();

    activateUpdate(registration, skipWaiting, reload);
    expect(skipWaiting).toHaveBeenCalledTimes(1);
    expect(reload).not.toHaveBeenCalled();

    container.dispatchEvent(new Event('controllerchange'));
    container.dispatchEvent(new Event('controllerchange'));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('reloads straight away when another tab already activated it', () => {
    const skipWaiting = vi.fn(() => Promise.resolve());
    const reload = vi.fn();

    activateUpdate(fakeRegistration(null).registration, skipWaiting, reload);

    expect(reload).toHaveBeenCalledTimes(1);
    expect(skipWaiting).not.toHaveBeenCalled();
  });
});
