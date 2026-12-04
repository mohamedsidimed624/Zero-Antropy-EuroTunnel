import { useContext } from 'react';
import { ThemeContext, type ThemeContextValue } from '../features/traversal/ThemeProvider';

/** Accès au thème (jour / tunnel). */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme doit être utilisé dans <ThemeProvider>.');
  return ctx;
}
