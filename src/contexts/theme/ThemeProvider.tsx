import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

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

  const [locked, setLocked] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    if (locked) return;
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [locked, theme, setTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme, locked, setLocked }),
    [theme, setTheme, toggleTheme, locked],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
