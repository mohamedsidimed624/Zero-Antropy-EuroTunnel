import { act, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';

import { STORAGE_KEYS } from '@/constants';
import { LanguageProvider } from '@/features/language';
import type { Language } from '@/types';

import { NETWORK_STATUS_STRINGS } from '../data/strings';
import { mockBrowserOnline, simulateConnectivityChange } from '../testUtils';
import { NetworkStatusIndicator } from './NetworkStatusIndicator';
import { NetworkStatusPanel } from './NetworkStatusPanel';

function renderInLanguage(language: Language, ui: ReactNode) {
  window.localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
  return render(<LanguageProvider>{ui}</LanguageProvider>);
}

beforeEach(() => {
  window.localStorage.clear();
  mockBrowserOnline(true);
});

describe('NetworkStatusPanel', () => {
  it('updates when the browser goes offline and back online', () => {
    const { onlineDetail, offlineDetail } = NETWORK_STATUS_STRINGS.en;
    renderInLanguage('en', <NetworkStatusPanel />);
    expect(screen.getByText('Online')).toBeDefined();
    expect(screen.getByText(onlineDetail)).toBeDefined();

    act(() => simulateConnectivityChange(false));
    expect(screen.getByText('Offline')).toBeDefined();
    expect(screen.getByText(offlineDetail)).toBeDefined();
    expect(screen.queryByText(onlineDetail)).toBeNull();

    act(() => simulateConnectivityChange(true));
    expect(screen.getByText('Online')).toBeDefined();
    expect(screen.queryByText(offlineDetail)).toBeNull();
  });

  it.each(['en', 'fr'] as const)('always states its limitation (%s)', (language) => {
    renderInLanguage(language, <NetworkStatusPanel />);

    expect(screen.getByText(NETWORK_STATUS_STRINGS[language].limitation)).toBeDefined();
  });

  it('is translated into French', () => {
    mockBrowserOnline(false);

    renderInLanguage('fr', <NetworkStatusPanel />);

    expect(screen.getByText('Hors ligne')).toBeDefined();
    expect(screen.getByText(NETWORK_STATUS_STRINGS.fr.offlineDetail)).toBeDefined();
  });
});

describe('NetworkStatusIndicator', () => {
  it('announces connectivity changes', () => {
    renderInLanguage('en', <NetworkStatusIndicator />);
    const indicator = screen.getByRole('status');
    expect(indicator.textContent).toBe('Online');

    act(() => simulateConnectivityChange(false));

    expect(indicator.textContent).toBe('Offline');
  });
});
