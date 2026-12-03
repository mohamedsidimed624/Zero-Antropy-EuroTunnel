/**
 * Every key written to localStorage / IndexedDB starts with this prefix,
 * so the app never collides with other sites on the same origin (e.g. localhost).
 * Features define their own keys as `${STORAGE_PREFIX}<feature>:<name>`.
 */
export const STORAGE_PREFIX = 'getlink:';

/** Keys for the app-wide preferences. */
export const STORAGE_KEYS = {
  theme: `${STORAGE_PREFIX}theme`,
  language: `${STORAGE_PREFIX}language`,
} as const;
