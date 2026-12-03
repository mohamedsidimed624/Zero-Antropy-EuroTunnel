import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { usePersistentState } from './usePersistentState';

const KEY = 'getlink:test:score';
const isScore = (value: unknown): value is number => typeof value === 'number';
const noScore = () => 0;

const renderScore = () => renderHook(() => usePersistentState(KEY, noScore, isScore));

beforeEach(() => {
  window.localStorage.clear();
});

describe('usePersistentState', () => {
  it('starts from the fallback without writing it', () => {
    const { result } = renderScore();

    expect(result.current[0]).toBe(0);
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it('keeps an update after the component is mounted again (navigation, reload)', () => {
    const first = renderScore();
    act(() => first.result.current[1](7));
    first.unmount();

    expect(renderScore().result.current[0]).toBe(7);
  });

  it('does not erase stored data it cannot read until a new value is set', () => {
    // For example progress written by a newer or older version of a feature.
    window.localStorage.setItem(KEY, '{"version":2,"score":7}');

    const { result } = renderScore();

    expect(result.current[0]).toBe(0);
    expect(window.localStorage.getItem(KEY)).toBe('{"version":2,"score":7}');
  });

  it('keeps working in memory when storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { result } = renderScore();

    act(() => result.current[1](3));

    expect(result.current[0]).toBe(3);
  });
});
