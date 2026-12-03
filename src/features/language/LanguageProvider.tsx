import { useCallback, useEffect, useMemo, type ReactNode } from 'react';

import { STORAGE_KEYS } from '@/constants';
import { usePersistentState } from '@/hooks/usePersistentState';

import {
  getBrowserLanguage,
  isLanguage,
  LanguageContext,
  type LanguageContextValue,
} from './languageContext';
import { translations, type TranslationKey } from './translations';

interface LanguageProviderProps {
  children: ReactNode;
}

/** Holds the interface language (persisted) and exposes the `t()` translation function. */
export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguage] = usePersistentState(
    STORAGE_KEYS.language,
    getBrowserLanguage,
    isLanguage,
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback((key: TranslationKey) => translations[language][key], [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return <LanguageContext value={value}>{children}</LanguageContext>;
}
