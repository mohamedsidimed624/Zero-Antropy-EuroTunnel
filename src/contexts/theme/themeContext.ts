import { createContext } from 'react';

import type { Theme } from '@/types';

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  /** true while something imposes the theme (the train is in the tunnel): no manual toggle. */
  locked: boolean;
  setLocked: (locked: boolean) => void;
}

export const DEFAULT_THEME: Theme = 'dark';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
