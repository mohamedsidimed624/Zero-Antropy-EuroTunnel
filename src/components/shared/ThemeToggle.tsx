import { Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui';
import { useTheme } from '@/contexts/theme';
import { useLanguage } from '@/features/language';

export function ThemeToggle() {
  const { theme, toggleTheme, locked } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';
  const action = isDark ? t('theme.switchToLight') : t('theme.switchToDark');
  const label = locked ? t('theme.locked') : action;
  const Icon = isDark ? Sun : Moon;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      disabled={locked}
      aria-label={label}
      title={label}
    >
      <Icon className="size-4" aria-hidden="true" />
    </Button>
  );
}
