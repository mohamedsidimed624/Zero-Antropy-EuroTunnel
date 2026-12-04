import { describe, expect, it } from 'vitest';

import { levels } from '../data/levels';
import { canEscape, progress, runReducer, score, startRun } from '../hooks/gameLogic';
import { readRecords, recordsForRun, recordsKey, writeRecords } from '../hooks/records';
import type { Run } from '../types';

const escapable = (run: Run) =>
  levels[run.level].arrows.find((a) => !run.removed.includes(a.id) && canEscape(levels[run.level], a, run.removed));

const blocked = (run: Run) =>
  levels[run.level].arrows.find((a) => !run.removed.includes(a.id) && !canEscape(levels[run.level], a, run.removed));

/** Removing an arrow never blocks another one, so taking any free arrow is enough to solve a level. */
function solve(level: number): Run {
  let run = startRun(level);
  for (let arrow = escapable(run); arrow; arrow = escapable(run)) {
    run = runReducer(run, { type: 'remove', arrowId: arrow.id })!;
  }
  return run;
}

describe('family game logic', () => {
  // Generating and solving the 20 grids is pure CPU work: a few seconds on an idle machine,
  // more than 30 s on a loaded one.
  it('can solve every level', { timeout: 120_000 }, () => {
    levels.forEach((level, index) => {
      const run = solve(index);

      expect(run.phase, `level ${index + 1}`).toBe('won');
      expect(progress(run)).toBe(100);
      expect(score(run)).toBe(level.arrows.length * 100);
    });
  });

  it('takes a life for a blocked arrow and loses after three', () => {
    const level = levels.findIndex((_, index) => blocked(startRun(index)));
    expect(level).toBeGreaterThanOrEqual(0);
    let run = startRun(level);
    const arrowId = blocked(run)!.id;

    for (const lives of [2, 1, 0]) {
      run = runReducer(run, { type: 'remove', arrowId })!;
      expect(run.lives).toBe(lives);
    }

    expect(run.phase).toBe('lost');
    expect(score(run)).toBe(0);
  });

  it('only counts time while playing, and can pause, restart, advance and leave', () => {
    const initial = startRun(0);
    const timed = runReducer(initial, { type: 'tick' })!;
    const paused = runReducer(timed, { type: 'pause' })!;

    expect(timed.seconds).toBe(1);
    expect(runReducer(paused, { type: 'tick' })).toBe(paused);
    expect(runReducer(paused, { type: 'pause' })?.phase).toBe('playing');
    expect(runReducer(paused, { type: 'restart' })).toEqual(initial);
    expect(runReducer(initial, { type: 'next' })).toBe(initial);
    expect(runReducer(solve(0), { type: 'next' })).toEqual(startRun(1));
    expect(runReducer(initial, { type: 'menu' })).toBeNull();
  });

  it('keeps the best score and the unlocked levels, and ignores damaged records', () => {
    const data = new Map<string, string>();
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
    };

    expect(readRecords(storage)).toEqual({ bestScore: 0, unlocked: 1 });
    writeRecords(storage, recordsForRun(solve(0)));
    const saved = readRecords(storage);
    expect(saved.unlocked).toBe(2);
    writeRecords(storage, { bestScore: 0, unlocked: 1 });
    expect(readRecords(storage)).toEqual(saved);

    storage.setItem(recordsKey, '{');
    expect(readRecords(storage)).toEqual({ bestScore: 0, unlocked: 1 });
    expect(writeRecords(undefined, { bestScore: 100, unlocked: 1 })).toEqual({ bestScore: 100, unlocked: 1 });
  });
});
