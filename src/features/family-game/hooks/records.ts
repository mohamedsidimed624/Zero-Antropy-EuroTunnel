import { levels } from "../data/levels";
import type { Records, Run } from "../types";
import { pointsPerArrow, score } from "./gameLogic";

export const recordsKey = "nuit-info.family-game.arrow-maze.records.v1";
type StorageAccess = Pick<Storage, "getItem" | "setItem">;

const defaults: Records = { bestScore: 0, unlocked: 1 };
const maxScore = Math.max(
  ...levels.map((level) => level.arrows.length * pointsPerArrow)
);

export function readRecords(storage?: StorageAccess): Records {
  try {
    const value = JSON.parse(storage?.getItem(recordsKey) ?? "null");
    if (value) {
      return {
        bestScore: Number.isInteger(value.bestScore) && value.bestScore >= 0 && value.bestScore <= maxScore
          ? value.bestScore : defaults.bestScore,
        unlocked: Number.isInteger(value.unlocked) && value.unlocked >= 1 && value.unlocked <= levels.length
          ? value.unlocked : defaults.unlocked,
      };
    }
  } catch {
    // Le stockage peut être indisponible selon les réglages du navigateur.
  }
  return defaults;
}

export function mergeRecords(first: Records, second: Records): Records {
  return { bestScore: Math.max(first.bestScore, second.bestScore), unlocked: Math.max(first.unlocked, second.unlocked) };
}

export function recordsForRun(run: Run): Records {
  return {
    bestScore: score(run),
    unlocked: Math.min(levels.length, run.level + (run.phase === "won" ? 2 : 1)),
  };
}

export function writeRecords(storage: StorageAccess | undefined, records: Records): Records {
  const merged = mergeRecords(records, readRecords(storage));
  try {
    storage?.setItem(recordsKey, JSON.stringify(merged));
  } catch {
    // Les résultats restent disponibles en mémoire pour la session.
  }
  return merged;
}
