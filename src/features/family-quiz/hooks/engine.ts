import { challengeQuestions, questionItems } from "../data/challenges";
import { factQuestions } from "../data/facts";
import { categories, kinds, surprises } from "../types";
import type { Answer, Difficulty, Game, Kind, Question, Round, Settings } from "../types";

export const bank: readonly Question[] = [...factQuestions, ...challengeQuestions];
export const byId = new Map(bank.map((question) => [question.id, question]));
export const lightningSeconds = 25;
export const trophies = ["arrival", "streak", "crew", "expert", "perfect", "chest"] as const;

export function shuffle<T>(values: readonly T[], random = Math.random): T[] {
  const items = [...values];
  for (let index = items.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

export function targetDifficulty(index: number, length: number, start: Difficulty): Difficulty {
  const increase = Math.floor(index * (4 - start) / length);
  return Math.min(3, start + increase) as Difficulty;
}

export function buildRoute(settings: Settings, random = Math.random): Round[] {
  const remaining = new Set(bank);
  const categoryCounts = new Map(categories.map((category) => [category, 0]));
  const kindCounts = new Map(kinds.map((kind) => [kind, 0]));
  const route: Round[] = [];
  const eventQueue = shuffle(surprises, random);
  let nextSurprise = 1 + Math.floor(random() * 2);

  for (let index = 0; index < settings.length; index += 1) {
    const difficulty = targetDifficulty(index, settings.length, settings.difficulty);
    if (eventQueue.length === 0) eventQueue.push(...shuffle(surprises, random));
    const event = index === nextSurprise ? eventQueue.shift() ?? null : null;
    if (event) nextSurprise += 2 + Math.floor(random() * 2);

    const candidates = [...remaining];
    let eligible = candidates;
    if (event === "mystery") eligible = candidates.filter((q) => q.kind === "mystery");
    if (event === "joker") eligible = candidates.filter((q) => "options" in q && q.options.length === 4);
    if (event === "lightning") eligible = candidates.filter((q) => "options" in q);
    if (!eligible.length) eligible = candidates;

    const distance = Math.min(...eligible.map((q) => Math.abs(q.difficulty - difficulty)));
    eligible = eligible.filter((q) => Math.abs(q.difficulty - difficulty) === distance);
    const last = byId.get(route.at(-1)?.id ?? "")?.category;
    const different = eligible.filter((q) => q.category !== last);
    if (different.length) eligible = different;
    const priority = (q: Question) => {
      const count = kindCounts.get(q.kind) ?? 0;
      const categoryCount = categoryCounts.get(q.category) ?? 0;
      const kindPenalty = count * (q.kind === "choice" ? 1 : 2);
      return categoryCount * 3 + kindPenalty;
    };
    const ordered = shuffle(eligible, random).sort((a, b) => priority(a) - priority(b));
    const question = ordered[0];
    remaining.delete(question);
    categoryCounts.set(question.category, (categoryCounts.get(question.category) ?? 0) + 1);
    kindCounts.set(question.kind, (kindCounts.get(question.kind) ?? 0) + 1);

    route.push({
      id: question.id,
      event,
      order: shuffle(questionItems(question).map((_, id) => id), random),
      wheel: categories.indexOf(question.category),
    });
  }
  return route;
}

export function newGame(settings: Settings, random = Math.random): Game {
  return {
    id: typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
    settings: { ...settings, players: settings.players.map((player) => ({ ...player, score: 0 })) },
    route: buildRoute(settings, random), stage: "wheel", index: 0, lives: 3, hints: 3, hintsUsed: false,
    elapsed: 0, lightning: lightningSeconds, combo: 0, bestCombo: 0, correct: 0, answer: null, points: 0, trophies: [],
  };
}

export function currentRound(game: Game) {
  return game.route[game.index];
}

export function currentQuestion(game: Game) {
  return byId.get(currentRound(game).id)!;
}

export function activePlayer(game: Game) {
  return game.index % game.settings.players.length;
}

export function totalScore(game: Game) {
  return game.settings.players.reduce((sum, player) => sum + player.score, 0);
}

export function solution(question: Question): number | number[] {
  if ("options" in question) return question.correct;
  if (question.kind === "memory") return [...question.sequence];
  return questionItems(question).map((_, index) => index);
}

export function isCorrect(question: Question, answer: Answer) {
  const expected = solution(question);
  if (typeof expected === "number") return expected === answer;
  return Array.isArray(answer) && answer.length === expected.length
    && expected.every((item, index) => answer[index] === item);
}

export function canSubmit(question: Question, answer: Answer) {
  if ("options" in question) return typeof answer === "number" && Number.isInteger(answer) && question.options[answer] !== undefined;
  if (!Array.isArray(answer) || !answer.every((index) => Number.isInteger(index) && index >= 0 && index < questionItems(question).length)) return false;
  return question.kind === "memory" ? answer.length === question.sequence.length
    : answer.length === questionItems(question).length && new Set(answer).size === answer.length;
}

export function wrongOptions(game: Game): number[] {
  const question = currentQuestion(game);
  if (!("options" in question) || question.options.length < 3) return [];
  const count = (currentRound(game).event === "joker" ? 2 : 0) + Number(game.hintsUsed);
  return currentRound(game).order.filter((id) => id !== question.correct).slice(0, Math.min(count, question.options.length - 2));
}

function withPoints(game: Game, points: number): Game {
  const index = activePlayer(game);
  const players = game.settings.players.map((player, i) => i === index ? { ...player, score: player.score + points } : player);
  return { ...game, settings: { ...game.settings, players } };
}

function award(game: Game, items: string[]) {
  return [...new Set([...game.trophies, ...items])];
}

function submit(game: Game, answer: Answer): Game {
  const correct = isCorrect(currentQuestion(game), answer);
  const combo = correct ? game.combo + 1 : 0;
  const multiplier = currentRound(game).event === "bonus" ? 2 : 1;
  const points = correct ? (100 + currentQuestion(game).difficulty * 25 + Math.min(4, combo - 1) * 20) * multiplier : 0;
  return {
    ...withPoints(game, points), stage: "feedback", answer, points,
    lives: correct ? game.lives : game.lives - 1,
    correct: game.correct + Number(correct), combo, bestCombo: Math.max(game.bestCombo, combo),
    trophies: award(game, combo >= 3 ? ["streak"] : []),
  };
}

export type Action = { type: "spin" | "event" | "hint" | "tick" | "next" }
  | { type: "answer"; answer: Answer };

export function gameReducer(game: Game, action: Action): Game {
  const round = currentRound(game);
  if (action.type === "spin" && game.stage === "wheel") return { ...game, stage: round.event ? "event" : "question" };
  if (action.type === "event" && game.stage === "event") {
    return {
      ...(round.event === "chest" ? withPoints(game, 50) : game),
      stage: "question",
      lives: round.event === "lifebuoy" ? Math.min(3, game.lives + 1) : game.lives,
      trophies: award(game, round.event === "chest" ? ["chest"] : []),
    };
  }
  if (action.type === "hint" && game.stage === "question" && game.hints > 0 && !game.hintsUsed) {
    return { ...game, hints: game.hints - 1, hintsUsed: true };
  }
  if (action.type === "tick" && game.stage === "question") {
    const lightning = round.event === "lightning" ? game.lightning - 1 : game.lightning;
    const updated = { ...game, elapsed: game.elapsed + Number(game.settings.timer), lightning };
    return lightning <= 0 ? submit(updated, null) : updated;
  }
  if (action.type === "answer" && game.stage === "question" && canSubmit(currentQuestion(game), action.answer)) {
    if (typeof action.answer === "number" && wrongOptions(game).includes(action.answer)) return game;
    return submit(game, action.answer);
  }
  if (action.type === "next" && game.stage === "feedback") {
    const end = game.lives === 0 || game.index + 1 === game.route.length;
    if (end) {
      const arrival = game.lives > 0;
      const medals = [
        arrival && "arrival",
        arrival && game.settings.mode === "coop" && "crew",
        arrival && game.settings.difficulty === 3 && "expert",
        arrival && game.correct === game.route.length && "perfect",
      ].filter((id): id is string => Boolean(id));
      return { ...game, stage: "result", trophies: award(game, medals) };
    }
    return {
      ...game, index: game.index + 1, stage: "wheel", answer: null, points: 0,
      lightning: lightningSeconds, hintsUsed: false,
    };
  }
  return game;
}

export const kindIcons: Record<Kind, string> = {
  choice: "compass", binary: "check", riddle: "spark", match: "link", order: "sort",
  flag: "flag", monument: "tower", memory: "signal", logic: "route", mystery: "lock",
};
