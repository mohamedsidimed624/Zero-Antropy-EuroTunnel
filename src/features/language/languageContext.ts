import { createContext } from 'react';

import type { Language } from '@/types';

import type { TranslationKey } from './translations';

export interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Returns the UI string for `key` in the current language. */
  t: (key: TranslationKey) => string;
}

export function isLanguage(value: unknown): value is Language {
  return value === 'fr' || value === 'en';
}

/** French browsers get French, everyone else English. */
export function getBrowserLanguage(): Language {
  return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);
