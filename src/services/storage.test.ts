import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readStoredValue, writeStoredValue } from './storage';

const KEY = 'getlink:test';
const isNumber = (value: unknown): value is number => typeof value === 'number';

beforeEach(() => {
  window.localStorage.clear();
});

describe('storage', () => {
  it('returns undefined for a key that was never written', () => {
    expect(readStoredValue(KEY, isNumber)).toBeUndefined();
  });

  it('reads back what it wrote', () => {
    writeStoredValue(KEY, 42);

    expect(readStoredValue(KEY, isNumber)).toBe(42);
  });

  it.each([
    ['a value of the wrong type', '"forty-two"'],
    ['corrupted JSON', '{not json'],
  ])('ignores %s', (_, raw) => {
    window.localStorage.setItem(KEY, raw);

    expect(readStoredValue(KEY, isNumber)).toBeUndefined();
  });

  it('survives a browser that refuses access to storage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(readStoredValue(KEY, isNumber)).toBeUndefined();
    expect(() => writeStoredValue(KEY, 1)).not.toThrow();
  });

  it('survives a full storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(() => writeStoredValue(KEY, 1)).not.toThrow();
    // Reported to developers, never to the passenger.
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
