import { useCallback, useState } from 'react';

import { readStoredValue, writeStoredValue, type TypeGuard } from '@/services/storage';

/**
 * `useState` backed by localStorage.
 *
 * - The stored value is validated with `isValid`; invalid or missing values fall back to `getFallback()`.
 * - Only explicit updates are persisted, so a computed fallback (e.g. browser language)
 *   is not frozen into storage.
 */
export function usePersistentState<T>(
  key: string,
  getFallback: () => T,
  isValid: TypeGuard<T>,
): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => readStoredValue(key, isValid) ?? getFallback());

  const setPersistedValue = useCallback(
    (next: T) => {
      setValue(next);
      writeStoredValue(key, next);
    },
    [key],
  );

  return [value, setPersistedValue];
}
