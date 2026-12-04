import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Challenge } from "./components/Challenge";
import { Icon } from "./components/Icon";
import { Setup } from "./components/Setup";
import { Wheel } from "./components/Wheel";
import { avatars } from "./data/avatars";
import { answerLabel } from "./hooks/answerLabel";
import { categoryCopy, challengeLabels, copyFor, difficultyLabels, eventCopy, modes, trophyCopy } from "./data/copy";
import { activePlayer, currentQuestion, currentRound, gameReducer, isCorrect, kindIcons, newGame, solution, totalScore } from "./hooks/engine";
import type { Action } from "./hooks/engine";
import { loadProfile, recordGame, saveProfile } from "./hooks/storage";
import { useAudio } from "./hooks/useAudio";
import type { Answer, FamilyQuizProps, Preferences, Settings } from "./types";
import "./family-quiz.css";

export type { FamilyQuizProps, Language as FamilyQuizLanguage, Theme as FamilyQuizTheme } from "./types";

type View = "home" | "setup" | "game" | "scores" | "trophies";

function toTime(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, "0")).join(":");
}

export function FamilyQuiz({ language, theme = "dark", onExit }: FamilyQuizProps) {
  const text = copyFor(language);
  const title = useId();
  const currentScreen = useRef<HTMLDivElement>(null);
  const [profile, setProfile] = useState(loadProfile);
  const [view, setView] = useState<View>("home");
  const [reduced, setReduced] = useState(() => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const game = profile.game;
  const sound = useAudio(profile.preferences.sound);
  const animated = profile.preferences.motion && !reduced;
  const playingQuestion = view === "game" && game?.stage === "question";
  const timing = playingQuestion && (game.settings.timer || currentRound(game).event === "lightning");

  useEffect(() => { saveProfile(profile); }, [profile]);

  useEffect(() => {
    currentScreen.current?.focus({ preventScroll: true });
  }, [view, game?.stage]);

  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const dispatch = useCallback((action: Action) => {
    setProfile((previous) => {
      if (!previous.game) return previous;
      const updated = gameReducer(previous.game, action);
      return updated === previous.game ? previous : recordGame(previous, updated);
    });
  }, []);

  useEffect(() => {
    if (!timing) return;
    const timer = window.setInterval(() => { if (!document.hidden) dispatch({ type: "tick" }); }, 1000);
    return () => window.clearInterval(timer);
  }, [timing, dispatch]);

  const finishSpin = useCallback(() => dispatch({ type: "spin" }), [dispatch]);

  function toggle(key: keyof Preferences) {
    setProfile((previous) => ({ ...previous, preferences: { ...previous.preferences, [key]: !previous.preferences[key] } }));
  }

  function start(settings: Settings) {
    const fresh = newGame(settings);
    setProfile((previous) => ({ ...previous, game: fresh }));
    setView("game");
    sound("spin");
  }

  function submit(answer: Answer) {
    if (!game || game.stage !== "question") return;
    sound(isCorrect(currentQuestion(game), answer) ? "good" : "bad");
    dispatch({ type: "answer", answer });
  }

  const best = profile.scores[0]?.score ?? 0;
  const active = Boolean(game && game.stage !== "result");
  const question = game ? currentQuestion(game) : null;
  const round = game ? currentRound(game) : null;
  const player = game?.settings.players[activePlayer(game)];
  const currentEvent = round?.event ? eventCopy[round.event] : null;
  const category = question ? categoryCopy[question.category] : null;
  const arrived = Boolean(game && game.stage === "result" && game.lives > 0);
  const nextFinishes = Boolean(game && (game.index === game.route.length - 1 || game.lives === 0));
  const feedbackCorrect = Boolean(game && question && isCorrect(question, game.answer));
  const rideProgress = game ? (arrived ? 1 : game.correct / game.route.length) : 0;

  return (
    <section className="cq" data-theme={theme} data-motion={animated ? "on" : "off"} lang={language} aria-labelledby={title}>
      <header className="cq-header">
        <div className="cq-brand">
          <span className="cq-brand-mark"><Icon name="train" size={25} /></span>
          <div><strong id={title}>Channel Quest</strong><span>{text.subtitle}</span></div>
        </div>
        <div className="cq-header-controls">
          <label className="cq-toggle"><input type="checkbox" checked={profile.preferences.sound} onChange={() => toggle("sound")} /> {text.sound}</label>
          <label className="cq-toggle"><input type="checkbox" checked={profile.preferences.motion} onChange={() => toggle("motion")} /> {text.motion}</label>
          {view !== "home" && <button type="button" className="cq-secondary" onClick={() => setView("home")}>{text.menu}</button>}
          <button type="button" className="cq-secondary" onClick={() => { saveProfile(profile); onExit(); }}>
            {view === "game" && active ? text.leave : text.exit}
          </button>
        </div>
      </header>

      <div className="cq-content">
        {view === "home" && (
          <>
            <div className="cq-hero">
              <div className="cq-hero-copy">
                <p className="cq-kicker"><Icon name="route" size={18} /> {text.brandRoute}</p>
                <h1>{text.main}</h1>
                <p className="cq-intro">{text.intro}</p>
                <div className="cq-home-actions">
                  <button type="button" className="cq-primary" onClick={() => setView("setup")}><Icon name="train" /> {text.depart}</button>
                  {active && <button type="button" className="cq-secondary" onClick={() => setView("game")}>{text.resume}</button>}
                </div>
              </div>
             
            </div>
            <nav className="cq-home-nav" aria-label={text.menu}>
              <span>{text.local}</span>
              <div>
                <button type="button" className="cq-secondary" onClick={() => setView("scores")}><Icon name="signal" size={18} /> {text.scores}</button>
                <button type="button" className="cq-secondary" onClick={() => setView("trophies")}><Icon name="trophy" size={20} /> {text.trophies}</button>
              </div>
            </nav>
          </>
        )}

        {view === "setup" && <Setup language={language} text={text} active={active} start={start} />}

        {view === "game" && game && question && round && category && player && (
          <>
            <div className="cq-trip-grid">
              <aside className="cq-trip cq-panel" aria-label={text.progress}>
                 <progress className="cq-progress" max={100} value={Math.round(rideProgress * 100)} aria-label={text.progress} />
                <div className="cq-dashboard">
                  <div>
                    <span>{text.round}</span><strong>{game.index + 1} <small>/ {game.route.length}</small></strong>
                  </div>
                  <div>
                    <span>{text.score}</span><strong className={game.stage === "feedback" && feedbackCorrect ? "cq-score-pop" : ""}>{totalScore(game)}</strong>
                  </div>
                 
                  <div><span>{text.combo}</span><strong>{game.combo}×</strong></div>
                </div>
                {game.settings.mode !== "solo" && game.stage !== "result" && (
                  <div className="cq-turn"><span className="cq-avatar"><Icon name={avatars[player.avatar]} size={17} /></span><span>{text.turn} <strong>{player.name}</strong></span></div>
                )}
                {game.settings.timer && <p className="cq-timer"><Icon name="clock" size={18} /> {text.answerTime} <strong>{toTime(game.elapsed)}</strong></p>}
              </aside>

              <div className="cq-play-main" tabIndex={-1} ref={currentScreen}>
                {game.settings.mode !== "solo" && game.stage !== "result" && (
                  <div className="cq-turn cq-turn-mobile"><span className="cq-avatar"><Icon name={avatars[player.avatar]} size={17} /></span><span>{text.turn} <strong>{player.name}</strong></span></div>
                )}
                {game.stage === "wheel" && (
                  <Wheel key={game.id + game.index} language={language} text={text} position={round.wheel}
                    hidden={round.event === "mystery"} animated={animated} spin={finishSpin} />
                )}

                {game.stage === "event" && currentEvent && (
                  <section className="cq-panel cq-event">
                    <span className="cq-event-icon"><Icon name={currentEvent.icon} size={46} /></span>
                    <p className="cq-kicker">{text.surprise}</p>
                    <h2>{currentEvent.title[language]}</h2>
                    <p>{currentEvent.description[language]}</p>
                    <button type="button" className="cq-primary" onClick={() => dispatch({ type: "event" })}>{text.toQuestion}</button>
                  </section>
                )}

                {(game.stage === "question" || game.stage === "feedback") && (
                  <section className="cq-panel cq-question">
                    <div className="cq-question-meta">
                      <span className="cq-kicker" style={{ "--cq-category": category.color } as CSSProperties}>
                        <Icon name={round.event === "mystery" ? "lock" : category.icon} size={17} />
                        {round.event === "mystery" && game.stage === "question" ? text.mystery : category.title[language]}
                      </span>
                      <span className="cq-difficulty">{difficultyLabels[question.difficulty][language]}</span>
                    </div>
                    <p className="cq-kind"><Icon name={kindIcons[question.kind]} size={16} /> {challengeLabels[question.kind][language]}</p>
                    <h2>{question.prompt[language]}</h2>
                    {game.stage === "question" ? (
                      <>
                        {round.event === "lightning" && <p className="cq-lightning"><Icon name="bolt" size={20} /> {text.lightTime} <strong>{game.lightning} s</strong></p>}
                        <Challenge key={game.id + round.id} game={game} question={question} language={language}
                          text={text} answer={submit} hint={() => dispatch({ type: "hint" })} />
                      </>
                    ) : (
                      <>
                        <div className="cq-feedback" data-correct={feedbackCorrect} role="status">
                          <div className="cq-feedback-top"><Icon name={feedbackCorrect ? "check" : "bolt"} size={27} />
                            <strong>{feedbackCorrect ? text.correct : game.answer === null ? text.timeout : text.wrong}</strong>
                            {game.points > 0 && <strong className="cq-gain">+{game.points}</strong>}
                          </div>
                          {!feedbackCorrect && game.answer !== null && <p className="cq-your-answer">{text.yourAnswer} · {answerLabel(question, game.answer, language)}</p>}
                          <p className="cq-right-answer">{text.answer} · <strong>{answerLabel(question, solution(question), language)}</strong></p>
                          <p>{question.explanation[language]}</p>
                          {feedbackCorrect && <div className="cq-particles" aria-hidden="true">{[0,1,2,3,4,5].map((i) => <i key={i} style={{ "--cq-particle": i } as CSSProperties} />)}</div>}
                        </div>
                        <button type="button" className="cq-primary cq-next" onClick={() => dispatch({ type: "next" })}>
                          {nextFinishes ? text.results : text.continue}
                        </button>
                      </>
                    )}
                  </section>
                )}

                {game.stage === "result" && (
                  <section className="cq-panel cq-result">
                    <span className="cq-event-icon"><Icon name={arrived ? "flag" : "train"} size={44} /></span>
                    <h2>{arrived ? text.arr : text.halt}</h2>
                    <p>{arrived ? text.resultGood : text.resultStop}</p>
                    <dl className="cq-result-stats">
                      <div><dt>{game.settings.mode === "coop" ? text.crewScore : text.score}</dt><dd>{totalScore(game)}</dd></div>
                      <div><dt>{text.correctCount}</dt><dd>{game.correct}/{game.route.length}</dd></div>
                      <div><dt>{text.best}</dt><dd>{best}</dd></div>
                    </dl>
                    {game.settings.mode !== "solo" && <div className="cq-ranking"><h3>{text.rankings}</h3>
                      <ol>{[...game.settings.players].sort((a, b) => b.score - a.score).map((p, i) =>
                        <li key={i}><span className="cq-avatar"><Icon name={avatars[p.avatar]} size={16} /></span><span>{p.name}</span><strong>{p.score}</strong></li>)}</ol>
                    </div>}
                    {game.trophies.length > 0 && <div className="cq-earned"><strong>{text.medals}</strong>
                      <ul>{Object.entries(trophyCopy).filter(([key]) => game.trophies.includes(key)).map(([key, trophy]) =>
                        <li key={key}><Icon name={trophy.icon} size={16} /> {trophy.title[language]}</li>)}</ul>
                    </div>}
                    <div className="cq-home-actions">
                      <button type="button" className="cq-primary" onClick={() => start(game.settings)}>{text.restart}</button>
                      <button type="button" className="cq-secondary" onClick={() => setView("scores")}>{text.scores}</button>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </>
        )}

        {view === "scores" && (
          <section className="cq-panel cq-collection">
            <h2><Icon name="signal" /> {text.scores}</h2>
            {profile.scores.length === 0 ? <p className="cq-muted">{text.empty}</p> : <ol className="cq-board-scores">
              {profile.scores.map((entry, index) => <li key={entry.id}>
                <span className="cq-rank">{index + 1}</span>
                <span><strong>{entry.name}</strong><small>{modes[entry.mode].title[language]}</small></span>
                <strong>{entry.score}</strong>
              </li>)}
            </ol>}
          </section>
        )}

        {view === "trophies" && (
          <section className="cq-panel cq-collection">
            <h2><Icon name="trophy" /> {text.trophies} <span className="cq-difficulty">{profile.trophies.length} / 6</span></h2>
            <ul className="cq-medal-grid">
              {Object.entries(trophyCopy).map(([key, trophy]) => {
                const earned = profile.trophies.includes(key);
                return <li data-earned={earned} key={key}>
                  <span className="cq-event-icon"><Icon name={earned ? trophy.icon : "lock"} size={30} /></span>
                  <div><strong>{trophy.title[language]}</strong><p>{trophy.desc[language]}</p><small>{earned ? text.completed : text.unlock}</small></div>
                </li>;
              })}
            </ul>
          </section>
        )}
      </div>
    </section>
  );
}

export default FamilyQuiz;
