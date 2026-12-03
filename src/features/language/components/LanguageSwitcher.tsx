import { Languages } from 'lucide-react';

import { Button } from '@/components/ui';

import { useLanguage } from '../hooks/useLanguage';

/** Toggles between French and English. Shows the language you would switch to. */
export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  const nextLanguage = language === 'fr' ? 'en' : 'fr';
  const label = t('language.switch');

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLanguage(nextLanguage)}
      aria-label={label}
      title={label}
    >
      <Languages className="size-4" aria-hidden="true" />
      <span className="uppercase">{nextLanguage}</span>
    </Button>
  );
}
