import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STORAGE_KEYS } from '@/constants';
import { LanguageProvider } from '@/features/language';

import { PwaStatusToast } from './PwaStatusToast';

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: vi.fn() }));

const updateServiceWorker = vi.fn(() => Promise.resolve());

/** Replaces the real registration hook with a service worker in the given state. */
function renderToast(state: { offlineReady?: boolean; needRefresh?: boolean }) {
  vi.mocked(useRegisterSW).mockImplementation(function useFakeRegisterSW() {
    return {
      offlineReady: useState(state.offlineReady ?? false),
      needRefresh: useState(state.needRefresh ?? false),
      updateServiceWorker,
    };
  });

  return render(
    <LanguageProvider>
      <PwaStatusToast />
    </LanguageProvider>,
  );
}

beforeEach(() => {
  window.localStorage.setItem(STORAGE_KEYS.language, JSON.stringify('en'));
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: new EventTarget(),
  });
  updateServiceWorker.mockClear();
});
afterEach(() => {
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

describe('PwaStatusToast', () => {
  it('renders nothing when there is nothing to report', () => {
    renderToast({});

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('says the app is ready offline, without an update button', () => {
    renderToast({ offlineReady: true });

    expect(screen.getByRole('status').textContent).toContain('ready to work offline');
    expect(screen.queryByRole('button', { name: 'Update' })).toBeNull();
  });

  it('activates the new version only when the user asks', () => {
    renderToast({ needRefresh: true });
    expect(updateServiceWorker).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Update' }));

    expect(updateServiceWorker).toHaveBeenCalledTimes(1);
  });

  it('can be dismissed', () => {
    renderToast({ needRefresh: true });

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(screen.queryByRole('status')).toBeNull();
    expect(updateServiceWorker).not.toHaveBeenCalled();
  });
});
