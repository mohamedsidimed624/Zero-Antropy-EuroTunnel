import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { type Language, type TranslationKey, translate } from './translations';

export interface LanguageContextValue {
  language: Language;
  /** true pendant la courte transition de changement de langue. */
  isSwitching: boolean;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'traversal.language';
const FADE_MS = 180;

function readStoredLanguage(fallback: Language): Language {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'fr' || value === 'en' ? value : fallback;
  } catch {
    return fallback;
  }
}

export function LanguageProvider({
  children,
  defaultLanguage = 'fr',
}: {
  children: ReactNode;
  defaultLanguage?: Language;
}) {
  const [language, setLanguageState] = useState<Language>(() =>
    typeof window === 'undefined' ? defaultLanguage : readStoredLanguage(defaultLanguage),
  );
  const [isSwitching, setIsSwitching] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      /* stockage indisponible : on ignore */
    }
  }, [language]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Transition fluide : on estompe le texte, on change la langue, puis on ré-affiche.
  const target = useRef<Language>(language);
  const setLanguage = useCallback((next: Language) => {
    if (target.current === next) return;
    target.current = next;
    setIsSwitching(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setLanguageState(next);
      window.requestAnimationFrame(() => setIsSwitching(false));
    }, FADE_MS);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(target.current === 'fr' ? 'en' : 'fr');
  }, [setLanguage]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      isSwitching,
      setLanguage,
      toggleLanguage,
      t: (key, vars) => translate(language, key, vars),
    }),
    [language, isSwitching, setLanguage, toggleLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
