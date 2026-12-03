import { useCallback, useEffect, useMemo, type ReactNode } from 'react';

import { STORAGE_KEYS } from '@/constants';
import { usePersistentState } from '@/hooks/usePersistentState';

import { DEFAULT_THEME, isTheme, ThemeContext, type ThemeContextValue } from './themeContext';

const getDefaultTheme = () => DEFAULT_THEME;

interface ThemeProviderProps {
  children: ReactNode;
}

/** Holds the colour theme and mirrors it on <html> (`.dark` class + `color-scheme`). */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = usePersistentState(STORAGE_KEYS.theme, getDefaultTheme, isTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
