import { levels, maxArrowsPerLevel } from "../data/levels";
import type { Records, Run } from "../types";
import { pointsPerArrow, score } from "./gameLogic";

export const recordsKey = "nuit-info.family-game.arrow-maze.records.v1";
type StorageAccess = Pick<Storage, "getItem" | "setItem">;

const defaults: Records = { bestScore: 0, unlocked: 1 };
// Borne haute : calculer le score maximal exact obligerait à générer tous les niveaux.
const maxScore = maxArrowsPerLevel * pointsPerArrow;

function isIntegerBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

export function readRecords(storage?: StorageAccess): Records {
  try {
    const value: unknown = JSON.parse(storage?.getItem(recordsKey) ?? "null");
    if (typeof value === "object" && value !== null) {
      const { bestScore, unlocked } = value as Partial<Record<keyof Records, unknown>>;
      return {
        bestScore: isIntegerBetween(bestScore, 0, maxScore) ? bestScore : defaults.bestScore,
        unlocked: isIntegerBetween(unlocked, 1, levels.length) ? unlocked : defaults.unlocked,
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
