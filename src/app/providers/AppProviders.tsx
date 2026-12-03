import type { ReactNode } from 'react';

import { ThemeProvider } from '@/contexts/theme';
import { LanguageProvider } from '@/features/language';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Every app-wide provider, in one place. Keep this list short: prefer local state
 * or feature-level hooks (e.g. useNetworkStatus needs no provider).
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <LanguageProvider>{children}</LanguageProvider>
    </ThemeProvider>
  );
}
