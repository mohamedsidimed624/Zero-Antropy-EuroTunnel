import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';

/** 'day' = thème clair normal, 'tunnel' = thème sombre. */
export type ThemeMode = 'day' | 'tunnel';

export interface ThemeContextValue {
  theme: ThemeMode;
  isTunnel: boolean;
  /** true quand le thème est imposé (train dans le tunnel) : le bouton manuel est désactivé. */
  locked: boolean;
  setTheme: (theme: ThemeMode) => void;
  setLocked: (locked: boolean) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  children,
  defaultTheme = 'day',
}: {
  children: ReactNode;
  defaultTheme?: ThemeMode;
}) {
  const [theme, setTheme] = useState<ThemeMode>(defaultTheme);
  const [locked, setLocked] = useState(false);

  // Le bouton manuel ne fait rien tant que le thème est verrouillé.
  const toggleTheme = useCallback(() => {
    if (locked) return;
    setTheme((t) => (t === 'day' ? 'tunnel' : 'day'));
  }, [locked]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, isTunnel: theme === 'tunnel', locked, setTheme, setLocked, toggleTheme }),
    [theme, locked, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
