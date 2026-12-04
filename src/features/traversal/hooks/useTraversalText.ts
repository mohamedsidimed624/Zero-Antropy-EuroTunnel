import { useCallback } from 'react';

import { useLanguage } from '@/features/language';

import { translate, type TranslationKey } from '../data/translations';

/** Texts of the traversal feature, in the language of the whole app. */
export function useTraversalText() {
  const { language, setLanguage } = useLanguage();
  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => translate(language, key, vars),
    [language],
  );

  return { language, setLanguage, t };
}
