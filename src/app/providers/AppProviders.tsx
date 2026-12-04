import type { ReactNode } from 'react';

import { ThemeProvider } from '@/contexts/theme';
import { LanguageProvider } from '@/features/language';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <LanguageProvider>{children}</LanguageProvider>
    </ThemeProvider>
  );
}