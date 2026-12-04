
import { useId, useState } from "react";
import { Board } from "./components/Board";
import { levels } from "./data/levels";
import { messages } from "./data/messages";
import { progress, score, canEscape } from "./hooks/gameLogic";
import { useFamilyGame } from "./hooks/useFamilyGame";
import type { FamilyGameProps } from "./types";
import "./family-game.css";

export type {
  FamilyGameLanguage,
  FamilyGameProps,
  FamilyGameTheme
} from "./types";

function formatTime(seconds: number) {
  return [
    Math.floor(seconds / 60),
    seconds % 60
  ].map((part) =>
    String(part).padStart(2, "0")
  ).join(":");
}

export function FamilyGame({
  language,
  theme,
  onExit
}: FamilyGameProps) {

  const text = messages[language];
  const { run, records, dispatch } = useFamilyGame();
  const [hintId, setHintId] = useState<number | null>(null);

  const [selectedLevel, selectLevel] =
    useState<number | null>(null);

  const [hintsLeft, setHintsLeft] = useState(3);

  const title = useId();
  const instructions = useId();

  const activeLevel =
    selectedLevel ?? records.unlocked - 1;

  const currentProgress = run ? progress(run) : 0;
  const currentScore = run ? score(run) : 0;

  const won = run?.phase === "won";
  const lost = run?.phase === "lost";
  const lastLevel = run?.level === levels.length - 1;

  const bestScore = Math.max(
    records.bestScore,
    currentScore
  );

function showHint() {
  if (!run || run.phase !== "playing" || hintsLeft <= 0) {
    return;
  }

  const level = levels[run.level];

  const arrow = level.arrows.find(
    (a) =>
      !run.removed.includes(a.id) &&
      canEscape(level, a, run.removed)
  );

  if (arrow) {
    setHintId(arrow.id);
    setHintsLeft((previous) => previous - 1);
  }
}

  function removeArrow(arrowId: number) {
    setHintId(null);

    dispatch({
      type: "remove",
      arrowId
    });
  }

 function restartGame() {
  setHintId(null);
  setHintsLeft(3);
  dispatch({ type: "restart" });
}

  function returnToLevels() {
    setHintId(null);
    selectLevel(null);
    dispatch({ type: "menu" });
  }

  const gameInstructions = language === "fr"
    ? "Clique sur une flèche dont le chemin de sortie est libre."
    : "Tap an arrow whose exit path is clear.";

  return (
    <section
      className="family-game mx-auto w-full max-w-6xl rounded-3xl p-4 sm:p-7 lg:p-10"
      data-family-theme={theme}
      lang={language}
      aria-labelledby={title}
    >

      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="fg-kicker mb-2 text-sm font-bold uppercase tracking-widest">
            {text.family}
          </p>

          <h1
            className="fg-title text-4xl font-bold tracking-tight sm:text-6xl"
            id={title}
          >
            {language === "fr" ? "Jeu des flèches" : "Arrow puzzle"}
          </h1>

          <p className="fg-muted mt-2 text-sm">
            {text.route}
          </p>
        </div>

        <button
          className="fg-button rounded-xl px-4 py-2 font-semibold"
          type="button"
          onClick={onExit}
        >
          {text.exit}
        </button>
      </header>

      {run ? (

        <div className="fg-layout grid gap-4">

          <section
            className="fg-panel rounded-2xl p-3 sm:p-5"
            aria-label={text.board}
          >

            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-semibold">
                {text.level} {run.level + 1} / {levels.length}
              </h2>

              <span className="fg-muted text-sm">
                {language === "fr"
                  ? "Progression"
                  : "Progress"}{" "}
                <strong className="fg-kicker">
                  {currentProgress} %
                </strong>
              </span>
            </div>

            <progress
              className="fg-progress mb-4 block w-full"
              value={currentProgress}
              max={100}
              aria-label={text.progress}
            />

            {/* MESSAGE DE DEFAITE */}

            {lost && (
              <div
                role="alert"
                style={{
                  background: "#fee2e2",
                  color: "#b91c1c",
                  padding: "15px",
                  borderRadius: "12px",
                  textAlign: "center",
                  marginBottom: "15px",
                  fontWeight: "bold"
                }}
              >
                {language === "fr"
                  ? "Partie perdue ! Réessayez."
                  : "Game Over! Try again."}
              </div>
            )}

            {/* MESSAGE DE VICTOIRE */}

            {won && (
              <div className="fg-victory mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">

                <p className="font-bold">
                  {lastLevel ? text.finished : text.won}
                </p>

                <button
                  className="fg-button fg-primary rounded-lg px-3 py-2 font-semibold"
                  type="button"
                  onClick={() => {
                    setHintId(null);

                    if (lastLevel) {
                      returnToLevels();
                    } else {
                      dispatch({ type: "next" });
                    }
                  }}
                >
                  {lastLevel ? text.levels : text.next}
                </button>

              </div>
            )}

            {/* PLATEAU DU JEU */}

            <Board
              run={run}
              text={text}
              instructionsId={instructions}
              onRemove={removeArrow}
              hintId={hintId}
            />

            {/* LES TROIS BOUTONS */}

            <div className="fg-tools">

              {/* INDICE */}

              <button
                type="button"
                title={language === "fr" ? "Indice" : "Hint"}
                aria-label={language === "fr" ? "Indice" : "Hint"}
               disabled={won || lost || hintsLeft <= 0}
                onClick={showHint}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M9 18h6M10 22h4M8 15a7 7 0 1 1 8 0l-1 3H9z"/>
                </svg>
                <span>{hintsLeft}</span>
              </button>

              {/* RECOMMENCER */}

              <button
                type="button"
                title={text.restart}
                aria-label={text.restart}
                onClick={restartGame}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M3 3v6h6M3 9a9 9 0 1 1 1 9"/>
                </svg>
              </button>

              {/* NIVEAUX */}

              <button
                type="button"
                title={text.levels}
                aria-label={text.levels}
                onClick={returnToLevels}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="7" cy="7" r="3"/>
                  <circle cx="17" cy="7" r="3"/>
                  <circle cx="7" cy="17" r="3"/>
                  <circle cx="17" cy="17" r="3"/>
                </svg>
              </button>

            </div>

            {hintId !== null && !won && !lost && (
              <p className="fg-muted mt-3 text-center text-sm" role="status">
                {language === "fr"
                  ? "Indice trouvé."
                  : "Hint found."}
              </p>
            )}

            <p className="sr-only" role="status">
              {currentProgress} %
            </p>

          </section>

          {/* STATISTIQUES */}

          <aside
            className="fg-panel flex flex-col gap-4 rounded-2xl p-3 sm:p-5"
            aria-label={language === "fr" ? "Statistiques" : "Statistics"}
          >

            <dl className="grid grid-cols-2 gap-2">

              {[
                [text.score, currentScore],
                [text.record, bestScore],
                [text.moves, run.moves],
                [text.time, formatTime(run.seconds)]
              ].map(([label, value]) => (

                <div
                  className="fg-stat min-w-0 rounded-xl px-3 py-2"
                  key={label}
                >
                  <dt className="fg-muted break-words text-sm">
                    {label}
                  </dt>

                  <dd className="text-xl font-bold tabular-nums">
                    {value}
                  </dd>
                </div>

              ))}

            </dl>

            {/* LES TROIS VIES */}

            <div
              className="flex justify-center gap-3"
              aria-label={`${run.lives}/3`}
            >
              {[0, 1, 2].map((i) => (

                <span
                  key={i}
                  className="text-3xl"
                  style={{
                    opacity: i < run.lives ? 1 : 0.2
                  }}
                >
                  💧
                </span>

              ))}
            </div>

            <p
              className="fg-muted text-sm"
              id={instructions}
            >
              {gameInstructions}
            </p>

          </aside>

        </div>

      ) : (

        /* MENU PRINCIPAL */

        <div className="fg-layout grid gap-4">

          <section className="fg-panel rounded-2xl p-5 sm:p-7">

            <p className="mb-5 max-w-xl text-lg">
              {language === "fr"
                ? "Profitez de votre traversée sous la Manche avec un jeu de réflexion en famille."
                : "Enjoy your Channel crossing with a family puzzle game."}
            </p>

            <h2 className="mb-2 font-bold">
              {text.rules}
            </h2>

            <ul className="fg-muted list-disc space-y-2 pl-5">

              <li>{gameInstructions}</li>

              <li>
                {language === "fr"
                  ? "Une flèche bloquée vous fait perdre une vie."
                  : "A blocked arrow costs you one life."}
              </li>

              <li>
                {language === "fr"
                  ? "Retirez toutes les flèches pour gagner."
                  : "Remove all arrows to win."}
              </li>

              <li>
                {language === "fr"
                  ? "Vous disposez de trois vies."
                  : "You have three lives."}
              </li>

            </ul>

          </section>

          <form
            className="fg-panel flex flex-col gap-3 rounded-2xl p-5 sm:p-7"
            onSubmit={(event) => {
              event.preventDefault();
              setHintId(null);

              dispatch({
                type: "start",
                level: activeLevel
              });
            }}
          >

            <p className="fg-muted text-sm">
              {text.record}{" "}
              <strong className="fg-kicker">
                {bestScore}
              </strong>
            </p>

            <label
              htmlFor={instructions}
              className="font-semibold"
            >
              {text.choose}
            </label>

            <select
              id={instructions}
              className="fg-button w-full rounded-xl px-3 py-2"
              value={activeLevel}
              onChange={(event) =>
                selectLevel(Number(event.target.value))
              }
            >

              {Array.from({ length: levels.length }, (_, index) => (

                <option
                  key={index}
                  value={index}
                  disabled={index >= records.unlocked}
                >
                  {text.level} {index + 1}
                  {index >= records.unlocked
                    ? " · " + text.locked
                    : ""}
                </option>

              ))}

            </select>

            <button
              className="fg-button fg-primary mt-1 rounded-xl px-4 py-2 font-bold"
              type="submit"
            >
              {text.start}
            </button>

          </form>

        </div>

      )}

    </section>
  );
}

export default FamilyGame;
