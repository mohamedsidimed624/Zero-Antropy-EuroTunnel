export type Language = "fr" | "en";
export type Theme = "dark" | "light";
export type Text = Readonly<Record<Language, string>>;

export interface FamilyQuizProps {
  language: Language;
  theme?: Theme;
  onExit: () => void;
}

export const categories = ["france", "britain", "tunnel", "geo", "science", "ocean", "food", "logic", "words", "curious"] as const;
export type Category = typeof categories[number];
export type Difficulty = 0 | 1 | 2 | 3;
export type Length = 10 | 20 | 30;
export type Mode = "solo" | "versus" | "coop";
export type Visual = "fr" | "gb" | "jp" | "ca" | "ie" | "it" | "de" | "se" | "eiffel" | "westminster" | "arc" | "stones" | "pisa" | "pyramid";

export const kinds = ["choice", "binary", "riddle", "match", "order", "flag", "monument", "memory", "logic", "mystery"] as const;
export type Kind = typeof kinds[number];
type Common = { id: string; category: Category; difficulty: Difficulty; prompt: Text; explanation: Text };
export type ChoiceQuestion = Common & {
  kind: "choice" | "binary" | "riddle" | "flag" | "monument" | "logic" | "mystery";
  options: readonly Text[];
  correct: number;
  visual?: Visual;
  clues?: readonly Text[];
};
export type MatchQuestion = Common & { kind: "match"; pairs: readonly { left: Text; right: Text }[] };
export type OrderQuestion = Common & { kind: "order"; items: readonly Text[] };
export type MemoryQuestion = Common & { kind: "memory"; items: readonly Text[]; sequence: readonly number[] };
export type Question = ChoiceQuestion | MatchQuestion | OrderQuestion | MemoryQuestion;
export type Answer = number | number[] | null;
export const surprises = ["bonus", "lifebuoy", "mystery", "lightning", "family", "joker", "chest"] as const;
export type Surprise = typeof surprises[number];
export type Player = { name: string; avatar: number; score: number };
export type Settings = {
  mode: Mode;
  difficulty: Difficulty;
  length: Length;
  players: Player[];
  timer: boolean;
};
export type Round = { id: string; order: number[]; event: Surprise | null; wheel: number };
export type Game = {
  id: string;
  settings: Settings;
  route: Round[];
  stage: "wheel" | "event" | "question" | "feedback" | "result";
  index: number;
  lives: number;
  hints: number;
  hintsUsed: boolean;
  elapsed: number;
  lightning: number;
  combo: number;
  bestCombo: number;
  correct: number;
  answer: Answer;
  points: number;
  trophies: string[];
};
export type Preferences = { sound: boolean; motion: boolean };
export const tx = (fr: string, en: string): Text => ({ fr, en });
