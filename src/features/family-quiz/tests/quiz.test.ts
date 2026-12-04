import { assert, test } from "vitest";
import { questionItems } from "../data/challenges";
import { activePlayer, bank, buildRoute, byId, currentQuestion, currentRound, gameReducer, isCorrect, newGame, shuffle, solution, targetDifficulty, totalScore, wrongOptions } from "../hooks/engine";
import { isSettings, loadProfile, recordGame, saveProfile } from "../hooks/storage";
import { categories, kinds, surprises } from "../types";
import type { Difficulty, Game, Length, Mode, Settings, Surprise } from "../types";

function rng(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function setup(mode: Mode = "solo", length: Length = 10, difficulty: Difficulty = 0): Settings {
  return {
    mode, length, difficulty, timer: true,
    players: mode === "solo" ? [{ name: "Mina", avatar: 0, score: 0 }]
      : ["Mina", "Sam", "Alex", "Jo"].map((name, avatar) => ({ name, avatar, score: 0 })),
  };
}

function atQuestion(game: Game) {
  const spun = gameReducer(game, { type: "spin" });
  return gameReducer(spun, { type: "event" });
}

function withEvent(event: Surprise, id = "science-0") {
  const game = newGame(setup(), rng(12));
  game.route[0] = { id, event, order: [1, 2, 0, 3], wheel: categories.indexOf(byId.get(id)!.category) };
  return game;
}

test("230 défis complets, catégories, formats, options distinctes et solutions valides", () => {
  assert.strictEqual(bank.length, 230);
  assert.strictEqual(new Set(bank.map((q) => q.id)).size, bank.length);
  assert.deepEqual(new Set(bank.map((q) => q.category)), new Set(categories));
  assert.deepEqual(new Set(bank.map((q) => q.kind)), new Set(kinds));
  for (const q of bank) {
    assert(q.prompt.en.trim() && q.prompt.fr.trim() && q.explanation.en.trim() && q.explanation.fr.trim(), q.id);
    const items = questionItems(q);
    if ("options" in q) assert.strictEqual(q.options.length, q.kind === "binary" ? 2 : 4, q.id);
    for (const language of ["fr", "en"] as const) assert.strictEqual(new Set(items.map((item) => item[language])).size, items.length, q.id);
    assert(isCorrect(q, solution(q)), q.id);
    assert(!isCorrect(q, null));
  }
});

test("Fisher–Yates, nouvelles parties, catégories alternées et difficulté progressive", () => {
  const input = [0, 1, 2, 3];
  assert.deepEqual(shuffle(input, () => 0), [1, 2, 3, 0]);
  assert.deepEqual(shuffle(input, () => .99), input);
  assert.deepEqual(input, [0, 1, 2, 3]);

  const seen = new Set();
  for (const length of [10,20,30] as const) {
    for (const difficulty of [0,1,2,3] as const) {
      for (let seed = 1; seed <= 18; seed++) {
        const route = buildRoute(setup("solo", length, difficulty), rng(seed));
        assert.strictEqual(route.length, length);
        assert.strictEqual(new Set(route.map((r) => r.id)).size, length);
        const decor = new Set(route.map((round) => byId.get(round.id)!.category));
        assert(decor.size >= Math.min(length - 2, 8));
        route.forEach((round, index) => {
          const question = byId.get(round.id)!;
          const expected = targetDifficulty(index, route.length, difficulty);
          assert(Math.abs(question.difficulty - expected) <= 1);
          const items = questionItems(question);
          assert.deepEqual([...round.order].sort((a,b) => a - b), items.map((_,i) => i));
          assert.strictEqual(round.wheel, categories.indexOf(question.category));
          if (round.event === "joker") assert("options" in question && question.options.length === 4);
          if (round.event === "mystery") assert.strictEqual(question.kind, "mystery");
          if (round.event) seen.add(round.event);
        });
      }
    }
  }
  assert.deepEqual(seen, new Set(surprises));
  assert.notDeepEqual(buildRoute(setup(), rng(42)), buildRoute(setup(), rng(43)));
});

test("une bonne réponse crédite le joueur, une erreur retire une goutte et rompt le combo", () => {
  let game = atQuestion(newGame(setup("versus"), rng(60)));
  assert.strictEqual(activePlayer(game), 0);
  game = gameReducer(game, { type: "answer", answer: solution(currentQuestion(game)) });
  assert.strictEqual(game.lives, 3);
  assert.strictEqual(game.combo, 1);
  assert(game.settings.players[0].score > 0);
  assert.strictEqual(game.settings.players[1].score, 0);
  const amount = totalScore(game);
  game = atQuestion(gameReducer(game, { type: "next" }));
  assert.strictEqual(activePlayer(game), 1);
  const q = currentQuestion(game);
  const value = solution(q);
  const wrong = typeof value === "number"
    ? currentRound(game).order.find((id) => id !== value && !wrongOptions(game).includes(id))!
    : [...value].reverse();
  game = gameReducer(game, { type: "answer", answer: wrong });
  assert.strictEqual(game.stage, "feedback");
  assert.strictEqual(game.lives, 2);
  assert.strictEqual(game.combo, 0);
  assert(totalScore(game) >= amount);
});

test("les indices, bonus, jokers, bouées, coffres et décompte ont un effet réel", () => {
  let game = atQuestion(withEvent("joker"));
  assert.strictEqual(wrongOptions(game).length, 2);
  game = gameReducer(game, { type: "hint" });
  assert.strictEqual(game.hints, 2);
  assert.strictEqual(gameReducer(game, { type: "hint" }).hints, 2);
  assert(!wrongOptions(game).includes(0));
  assert.strictEqual(gameReducer(game, { type: "answer", answer: wrongOptions(game)[0] }), game);
  assert.strictEqual(gameReducer({ ...game, hints: 0, hintsUsed: false }, { type: "hint" }).hints, 0);

  const bonus = gameReducer(atQuestion(withEvent("bonus")), { type: "answer", answer: 0 });
  assert.strictEqual(bonus.points, 250);
  const rescue = atQuestion({ ...withEvent("lifebuoy"), lives: 2 });
  assert.strictEqual(rescue.lives, 3);
  const chest = atQuestion(withEvent("chest"));
  assert.strictEqual(totalScore(chest), 50);
  assert(chest.trophies.includes("chest"));

  game = atQuestion({ ...withEvent("lightning"), lightning: 1 });
  game = gameReducer(game, { type: "tick" });
  assert.strictEqual(game.stage, "feedback");
  assert.strictEqual(game.answer, null);
  assert.strictEqual(game.lives, 2);
  assert.strictEqual(game.elapsed, 1);
});

test("un équipage peut terminer la traversée et débloquer ses trophées une seule fois", () => {
  let game = newGame(setup("coop", 10, 3), rng(83));
  while (game.stage !== "result") {
    game = atQuestion(game);
    game = gameReducer(game, { type: "answer", answer: solution(currentQuestion(game)) });
    game = gameReducer(game, { type: "next" });
  }
  assert.strictEqual(game.correct, 10);
  assert.strictEqual(game.lives, 3);
  assert(game.trophies.includes("crew") && game.trophies.includes("expert") && game.trophies.includes("perfect"));
  const profile = recordGame(loadProfile(), game);
  const twice = recordGame(profile, game);
  assert.strictEqual(twice.scores.length, 1);
  assert.strictEqual(twice.scores[0].score, totalScore(game));
  assert.deepEqual(twice.trophies, profile.trophies);
});

test("une partie interrompue est restaurée et une sauvegarde illisible est ignorée", () => {
  let saved = "";
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true, value: { getItem: () => saved, setItem: (_: string, value: string) => { saved = value; } },
  });
  try {
    const game = atQuestion(newGame(setup(), rng(44)));
    assert(isSettings(game.settings));
    assert(!isSettings({ ...game.settings, length: 99 as Length }));
    const profile = recordGame(loadProfile(), game);
    saveProfile(profile);
    assert.deepEqual(loadProfile(), profile);
    saved = "broken JSON";
    assert.strictEqual(loadProfile().game, null);
  } finally {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
