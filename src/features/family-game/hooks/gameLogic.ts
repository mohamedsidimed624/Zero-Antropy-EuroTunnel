
import { levels, controls } from "../data/levels";
import type { ArrowPath, Level, Run } from "../types";

export const pointsPerArrow = 100;

export type RunAction =
  | { type: "start"; level: number }
  | { type: "remove"; arrowId: number }
  | {
      type: "pause" | "tick" | "restart" | "next" | "menu";
    };

// Initialiser une partie
export function startRun(level: number): Run {
  return {
    level,
    removed: [],
    lives: 3,
    moves: 0,
    seconds: 0,
    score: 0,
    phase: "playing",
  };
}

// Identifier les cases occupées par un chemin
export function getOccupiedCells(arrow: ArrowPath): string[] {
  const cells = new Set<string>();

  for (let i = 0; i < arrow.points.length - 1; i++) {
    const a = arrow.points[i];
    const b = arrow.points[i + 1];

    const dx = Math.sign(b.x - a.x);
    const dy = Math.sign(b.y - a.y);

    const distance = Math.max(
      Math.abs(b.x - a.x),
      Math.abs(b.y - a.y)
    );

    for (let j = 0; j <= distance; j++) {
      cells.add(`${a.x + dx * j},${a.y + dy * j}`);
    }
  }

  return [...cells];
}

// Vérifier si la sortie est libre
export function canEscape(
  level: Level,
  arrow: ArrowPath,
  removed: readonly number[]
): boolean {
  const occupied = new Set<string>();

  for (const other of level.arrows) {
    if (
      other.id !== arrow.id &&
      !removed.includes(other.id)
    ) {
      for (const cell of getOccupiedCells(other)) {
        occupied.add(cell);
      }
    }
  }
  

  const head = arrow.points[arrow.points.length - 1];
  const [dx, dy] = controls[arrow.direction].vector;

  let x = head.x + dx;
  let y = head.y + dy;

  while (
    x >= 0 &&
    y >= 0 &&
    x < level.columns &&
    y < level.rows
  ) {
    if (occupied.has(`${x},${y}`)) {
      return false;
    }

    x += dx;
    y += dy;
  }

  return true;
}
export function getCollisionDistance(
  level: Level,
  arrow: ArrowPath,
  removed: readonly number[]
): number | null {

  const occupied = new Set<string>();

  for (const other of level.arrows) {
    if (
      other.id !== arrow.id &&
      !removed.includes(other.id)
    ) {
      for (const cell of getOccupiedCells(other)) {
        occupied.add(cell);
      }
    }
  }

  const head = arrow.points[arrow.points.length - 1];
  const [dx, dy] = controls[arrow.direction].vector;

  let x = head.x + dx;
  let y = head.y + dy;
  let distance = 1;

  while (
    x >= 0 &&
    y >= 0 &&
    x < level.columns &&
    y < level.rows
  ) {
    if (occupied.has(`${x},${y}`)) {
      return distance;
    }

    x += dx;
    y += dy;
    distance++;
  }

  return null;
}

// Calculer la progression
export function progress(run: Run): number {
  return Math.floor(
    (run.removed.length * 100) /
      levels[run.level].arrows.length
  );
}

// Calculer le score
export function score(run: Run): number {
  return run.score;
}

// Gérer les actions du joueur
export function runReducer(
  run: Run | null,
  action: RunAction
): Run | null {

  if (action.type === "start") {
    return levels[action.level]
      ? startRun(action.level)
      : run;
  }

  if (action.type === "menu") return null;
  if (!run) return run;

  switch (action.type) {

    case "remove": {
      if (run.phase !== "playing") return run;

      const level = levels[run.level];

      const arrow = level.arrows.find(
        (a) => a.id === action.arrowId
      );

      if (!arrow || run.removed.includes(arrow.id)) {
        return run;
      }

      // Sortie bloquée
      if (!canEscape(level, arrow, run.removed)) {
        const lives = Math.max(0, run.lives - 1);

        return {
          ...run,
          lives,
          moves: run.moves + 1,
          phase: lives === 0 ? "lost" : "playing",
        };
      }

      // Sortie libre
      const removed = [...run.removed, arrow.id];

      return {
        ...run,
        removed,
        moves: run.moves + 1,
        score: run.score + pointsPerArrow,
        phase:
          removed.length === level.arrows.length
            ? "won"
            : "playing",
      };
    }

    case "pause":
      if (run.phase === "won" || run.phase === "lost") {
        return run;
      }

      return {
        ...run,
        phase:
          run.phase === "playing"
            ? "paused"
            : "playing",
      };

    case "tick":
      return run.phase === "playing"
        ? { ...run, seconds: run.seconds + 1 }
        : run;

    case "restart":
      return startRun(run.level);

    case "next":
      return run.phase === "won" &&
        run.level + 1 < levels.length
        ? startRun(run.level + 1)
        : run;

    default:
      return run;
  }
}
