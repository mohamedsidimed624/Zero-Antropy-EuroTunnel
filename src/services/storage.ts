/**
 * Safe access to localStorage.
 *
 * Storage can throw (private browsing, quota exceeded, disabled cookies) or hold
 * values written by an older version of the app, so every read is validated and
 * every failure is swallowed: the app keeps working with in-memory state.
 *
 * Owner: Developer 1 (Offline & Architecture). IndexedDB helpers belong in this folder too.
 */

export type TypeGuard<T> = (value: unknown) => value is T;

export function readStoredValue<T>(key: string, isValid: TypeGuard<T>): T | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return undefined;

    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export function writeStoredValue(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn(`[storage] Could not persist "${key}"`, error);
    }
  }
}
