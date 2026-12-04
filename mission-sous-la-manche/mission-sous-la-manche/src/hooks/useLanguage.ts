import { useContext } from 'react';
import { LanguageContext, type LanguageContextValue } from '../features/language/LanguageProvider';

/** Accès à la langue courante et à la fonction de traduction t(). */
export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage doit être utilisé dans <LanguageProvider>.');
  return ctx;
}
