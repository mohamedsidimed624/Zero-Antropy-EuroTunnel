import { byId, trophies } from "./engine";
import { surprises } from "../types";
import type { Game, Preferences, Settings } from "../types";

const key = "nuit-info.family-quiz.channel-quest.v1";
export type RecordEntry = { id: string; name: string; score: number; date: number; mode: Settings["mode"] };
export type Profile = { game: Game | null; preferences: Preferences; scores: RecordEntry[]; trophies: string[] };

const fresh = (): Profile => ({ game: null, preferences: { sound: false, motion: true }, scores: [], trophies: [] });
const integer = (value: number, min: number, max: number) => Number.isInteger(value) && value >= min && value <= max;

export function isSettings(value?: Settings): value is Settings {
  if (!value || ![10, 20, 30].includes(value.length) || !integer(value.difficulty, 0, 3) || typeof value.timer !== "boolean") return false;
  if (!["solo", "versus", "coop"].includes(value.mode) || !Array.isArray(value.players)) return false;
  if (value.mode === "solo" ? value.players.length !== 1 : value.players.length < 2 || value.players.length > 4) return false;
  return value.players.every((p) => p && typeof p.name === "string" && p.name.length <= 24 && integer(p.avatar, 0, 5) && integer(p.score, 0, 100_000));
}

function gameIsValid(game?: Game): game is Game {
  return Boolean(game
    && typeof game.id === "string"
    && isSettings(game.settings)
    && ["wheel", "event", "question", "feedback", "result"].includes(game.stage)
    && Array.isArray(game.route) && game.route.length === game.settings.length
    && new Set(game.route.map((round) => round.id)).size === game.route.length
    && game.route.every((round) => {
      const question = byId.get(round?.id);
      if (!question || !Array.isArray(round.order) || !integer(round.wheel, 0, 9)) return false;
      const size = "options" in question ? question.options.length : "pairs" in question ? question.pairs.length : question.items.length;
      return round.order.length === size && new Set(round.order).size === size
        && round.order.every((item) => integer(item, 0, size - 1))
        && (round.event === null || surprises.includes(round.event));
    })
    && integer(game.index, 0, game.route.length - 1) && integer(game.lives, 0, 3)
    && integer(game.hints, 0, 3) && typeof game.hintsUsed === "boolean"
    && integer(game.elapsed, 0, 1_000_000) && integer(game.lightning, 0, 25)
    && integer(game.points, 0, 2000) && integer(game.bestCombo, 0, 30) && integer(game.combo, 0, 30)
    && integer(game.correct, 0, 30) && Array.isArray(game.trophies)
    && (game.answer === null || Number.isInteger(game.answer)
      || (Array.isArray(game.answer) && game.answer.every(Number.isInteger))));
}

function recordIsValid(entry: RecordEntry) {
  return entry && typeof entry.id === "string" && typeof entry.name === "string" && entry.name.length <= 96
    && integer(entry.score, 0, 100_000) && Number.isFinite(entry.date) && ["solo", "coop", "versus"].includes(entry.mode);
}

export function loadProfile(): Profile {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null") as Partial<Profile> | null;
    if (!value) return fresh();
    return {
      game: gameIsValid(value.game ?? undefined) ? value.game! : null,
      preferences: { sound: value.preferences?.sound === true, motion: value.preferences?.motion !== false },
      scores: Array.isArray(value.scores) ? value.scores.filter(recordIsValid).slice(0, 12) : [],
      trophies: Array.isArray(value.trophies) ? trophies.filter((id) => value.trophies?.includes(id)) : [],
    };
  } catch {
    return fresh();
  }
}

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(key, JSON.stringify(profile));
  } catch {
    // The current session stays available when browser storage is disabled.
  }
}

export function recordGame(profile: Profile, game: Game): Profile {
  if (game.stage !== "result") return { ...profile, game };
  const entries = game.settings.mode === "coop"
    ? [{ name: game.settings.players.map((player) => player.name).join(" & ").slice(0, 96), score: game.settings.players.reduce((sum, player) => sum + player.score, 0) }]
    : game.settings.players;
  const previous = profile.scores.filter((entry) => !entry.id.startsWith(game.id + ":"));
  const scores = [...previous, ...entries.map((entry, index) => ({
    id: game.id + ":" + index, name: entry.name, score: entry.score, date: Date.now(), mode: game.settings.mode,
  }))].sort((a, b) => b.score - a.score).slice(0, 12);
  return { ...profile, game, scores, trophies: [...new Set([...profile.trophies, ...game.trophies])] };
}
