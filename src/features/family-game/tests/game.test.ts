import assert from "node:assert/strict";
import test from "node:test";
import { controls, levels, slide } from "../data/levels";
import { progress, runReducer, score, startRun, swipeDirection } from "../hooks/gameLogic";
import { readRecords, recordsForRun, recordsKey, writeRecords } from "../hooks/records";
import type { Direction } from "../types";

const directions = Object.keys(controls) as Direction[];

test("un déplacement va jusqu’au mur, éclaire les cases uniques et marque les points", () => {
  const run = startRun(0);
  assert.equal(progress(run), 0);
  assert.equal(score(run), 0);
  assert.deepEqual(slide(levels[0], run.position, "ArrowUp"), []);
  assert.equal(runReducer(run, { type: "move", direction: "ArrowUp" }), run);
  assert.deepEqual(slide(levels[0], run.position, "ArrowRight"), [14, 15]);

  const moved = runReducer(run, { type: "move", direction: "ArrowRight" });
  assert.ok(moved);
  assert.equal(moved.position, 15);
  assert.equal(moved.moves, 1);
  assert.deepEqual(moved.painted, [13, 14, 15]);
  assert.equal(score(moved), 300);
  assert.equal(progress(moved), 27);

  const returned = runReducer(moved, { type: "move", direction: "ArrowLeft" });
  assert.ok(returned);
  assert.equal(returned.moves, 2);
  assert.equal(score(returned), 300);
});

test("pause, chrono, redémarrage et gestes respectent les frontières d’une partie", () => {
  const initial = startRun(0);
  assert.equal(runReducer(initial, { type: "tick" }), initial);
  const moved = runReducer(initial, { type: "move", direction: "ArrowRight" });
  const timed = runReducer(moved, { type: "tick" });
  assert.ok(timed);
  assert.equal(timed.seconds, 1);
  const paused = runReducer(timed, { type: "pause" });
  assert.ok(paused);
  assert.equal(runReducer(paused, { type: "move", direction: "ArrowLeft" }), paused);
  assert.equal(runReducer(paused, { type: "tick" }), paused);
  assert.equal(runReducer(paused, { type: "pause" })?.phase, "playing");
  assert.equal(runReducer(initial, { type: "next" }), initial);
  assert.deepEqual(runReducer(paused, { type: "restart" }), initial);
  assert.equal(swipeDirection(19, 0), null);
  assert.equal(swipeDirection(-48, 12), "ArrowLeft");
  assert.equal(swipeDirection(6, -51), "ArrowUp");
  assert.equal(swipeDirection(5, 50), "ArrowDown");
});

test("les dix niveaux sont résolubles et la longueur minimale de la solution augmente", () => {
  const minima = levels.map((level, index) => {
    assert.equal(level.tiles.length, level.rows * level.columns);
    const queue = [startRun(index)];
    const visited = new Set<string>();
    for (const state of queue) {
      if (state.phase === "won") {
        assert.equal(progress(state), 100);
        assert.equal(score(state), level.total * 100);
        assert.equal(runReducer(state, { type: "tick" }), state);
        if (index + 1 < levels.length) {
          assert.equal(recordsForRun(state).unlocked, index + 2);
          assert.deepEqual(runReducer(state, { type: "next" }), startRun(index + 1));
        } else {
          assert.equal(recordsForRun(state).unlocked, levels.length);
          assert.equal(runReducer(state, { type: "next" }), state);
        }
        return state.moves;
      }
      for (const direction of directions) {
        const next = runReducer(state, { type: "move", direction });
        if (!next || state === next) continue;
        const mask = next.painted.reduce((bits, tile) => bits | 1n << BigInt(tile), 0n);
        const id = next.position + ":" + mask;
        if (visited.has(id)) continue;
        visited.add(id);
        queue.push(next);
      }
    }
    assert.fail("Aucune solution pour le niveau " + (index + 1));
  });
  assert.deepEqual(minima, [4, 5, 6, 8, 10, 12, 15, 18, 21, 24]);
});

test("la sauvegarde locale préserve le meilleur score et les niveaux déjà débloqués", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  assert.deepEqual(readRecords(storage), { bestScore: 0, unlocked: 1 });
  writeRecords(storage, { bestScore: 1100, unlocked: 2 });
  writeRecords(storage, { bestScore: 300, unlocked: 1 });
  assert.deepEqual(readRecords(storage), { bestScore: 1100, unlocked: 2 });
  storage.setItem(recordsKey, "{");
  assert.deepEqual(readRecords(storage), { bestScore: 0, unlocked: 1 });
  storage.setItem(recordsKey, '{"bestScore":400,"unlocked":99}');
  assert.deepEqual(readRecords(storage), { bestScore: 400, unlocked: 1 });
  assert.deepEqual(writeRecords(undefined, { bestScore: 500, unlocked: 1 }), { bestScore: 500, unlocked: 1 });
});
