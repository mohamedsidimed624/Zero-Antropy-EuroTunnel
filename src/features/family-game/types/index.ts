
export type FamilyGameLanguage = "fr" | "en";
export type FamilyGameTheme = "light" | "dark";

export interface FamilyGameProps {
  language: FamilyGameLanguage;
  onExit: () => void;
  theme?: FamilyGameTheme;
}

export type Direction =
  | "ArrowUp"
  | "ArrowLeft"
  | "ArrowDown"
  | "ArrowRight";

export interface Point {
  x: number;
  y: number;
}

export interface ArrowPath {
  id: number;
  points: readonly Point[];
  direction: Direction;
}

export interface Level {
  columns: number;
  rows: number;
  arrows: readonly ArrowPath[];
}

export interface Run {
  level: number;
  removed: readonly number[];
  lives: number;
  moves: number;
  seconds: number;
  score: number;
  phase: "playing" | "paused" | "won" | "lost";
}

export interface Records {
  bestScore: number;
  unlocked: number;
}
