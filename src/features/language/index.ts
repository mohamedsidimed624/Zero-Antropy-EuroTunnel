// Public API of the language feature. Other features import only from "@/features/language".
export { LanguageSwitcher } from './components/LanguageSwitcher';
export { useLanguage } from './hooks/useLanguage';
export { isLanguage, type LanguageContextValue } from './languageContext';
export { LanguageProvider } from './LanguageProvider';
export type { TranslationKey } from './translations';
