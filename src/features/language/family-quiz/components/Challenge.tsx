import { useState } from "react";
import { alt } from "../data/alt";
import type { Copy } from "../data/copy";
import { questionItems } from "../data/challenges";
import { canSubmit, solution, wrongOptions } from "../hooks/engine";
import type { Answer, Game, Language, Question } from "../types";
import { Icon } from "./Icon";
import { QuizVisual } from "./Visual";

export function answerLabel(question: Question, answer: Answer, language: Language) {
  if (typeof answer === "number" && "options" in question) return question.options[answer]?.[language] ?? "";
  if (!Array.isArray(answer)) return "";
  if (question.kind === "match") {
    return answer.map((item, index) => question.pairs[index]?.left[language] + " = " + question.pairs[item]?.right[language]).join(" · ");
  }
  const items = questionItems(question);
  return answer.map((item) => items[item]?.[language]).join(" → ");
}

export function Challenge({ game, question, language, text, answer, hint }: {
  game: Game; question: Question; language: Language; text: Copy;
  answer: (value: Answer) => void; hint: () => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const [sequence, setSequence] = useState<number[]>([]);
  const [pairs, setPairs] = useState<number[]>(() => question.kind === "match" ? question.pairs.map(() => -1) : []);
  const [studying, setStudying] = useState(question.kind === "memory");
  const [visibleClues, setVisibleClues] = useState(1);
  const round = game.route[game.index];
  const disabled = wrongOptions(game);
  const items = questionItems(question);
  const expected = solution(question);
  const signalIcons = ["tower", "train", "wave", "spark", "anchor"];
  const picked = "options" in question ? choice : question.kind === "match" ? pairs : sequence;
  const ready = !studying && (typeof picked === "number" ? !disabled.includes(picked) : true)
    && canSubmit(question, picked);

  let hintText: string;
  if (question.kind === "binary") hintText = text.hintFact + " : " + question.explanation[language];
  else if (question.kind === "mystery") hintText = question.clues?.at(-1)?.[language] ?? text.hintChoice;
  else if ("options" in question) hintText = text.hintChoice;
  else if (question.kind === "match") hintText = question.pairs[0].left[language] + " = " + question.pairs[0].right[language];
  else hintText = text.hintFirst + " : " + items[(expected as number[])[0]][language];

  return (
    <form className="cq-challenge" data-kind={question.kind} onSubmit={(event) => {
      event.preventDefault();
      if (ready) answer(picked);
    }}>
      {"visual" in question && question.visual && <QuizVisual visual={question.visual} label={alt[question.visual][language]} />}

      {question.kind === "mystery" && question.clues && (
        <div className="cq-clues">
          <ol aria-live="polite">{question.clues.slice(0, visibleClues).map((clue) => <li key={clue.fr}>{clue[language]}</li>)}</ol>
          {visibleClues < question.clues.length && <button type="button" className="cq-secondary" onClick={() => setVisibleClues(visibleClues + 1)}>{text.nextClue}</button>}
        </div>
      )}

      {"options" in question ? (
        <div className="cq-options grid gap-2 sm:grid-cols-2" role="group" aria-label={question.prompt[language]}>
          {round.order.filter((index) => !disabled.includes(index)).map((index, position) => (
            <button type="button" className="cq-answer" aria-pressed={choice === index} key={index} onClick={() => setChoice(index)}>
              <span aria-hidden="true">{String.fromCharCode(65 + position)}</span>{question.options[index][language]}
            </button>
          ))}
        </div>
      ) : question.kind === "match" ? (
        <div className="cq-matches">
          {question.pairs.map((pair, row) => (
            <label key={pair.left.fr}>
              <strong>{pair.left[language]}</strong>
              <select value={pairs[row]} onChange={(event) => {
                const value = Number(event.currentTarget.value);
                setPairs((previous) => previous.map((current, index) => index === row ? value : current));
              }}>
                <option value={-1}>{text.match}</option>
                {round.order.map((index) => (
                  <option key={index} value={index} disabled={pairs.some((value, position) => value === index && position !== row)}>
                    {question.pairs[index].right[language]}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ) : (
        <>
          {question.kind === "memory" && <p className="cq-muted">{studying ? text.remember : text.again}</p>}
          <ol className="cq-sequence" aria-live="polite">
            {(studying && question.kind === "memory" ? question.sequence : sequence)
              .map((id, index) => <li key={index}><span>{index + 1}</span>{question.kind === "memory" && <Icon name={signalIcons[id]} size={16} />}{items[id][language]}</li>)}
          </ol>
          {studying ? <button type="button" className="cq-secondary" onClick={() => setStudying(false)}>{text.memoryReady}</button> : (
            <div className="cq-token-list">
              {round.order.map((id) => <button className="cq-secondary" key={id} type="button"
                disabled={question.kind === "order" ? sequence.includes(id) : sequence.length >= (expected as number[]).length}
                onClick={() => setSequence([...sequence, id])}>{question.kind === "memory" && <Icon name={signalIcons[id]} size={16} />}{items[id][language]}</button>)}
              <button type="button" className="cq-secondary" disabled={sequence.length === 0}
                onClick={() => setSequence(sequence.slice(0, -1))}>{text.undo}</button>
            </div>
          )}
        </>
      )}

      {game.hintsUsed && <p className="cq-hint" role="status">{hintText}</p>}
      <div className="cq-question-actions">
        <button className="cq-secondary" type="button" onClick={hint} disabled={game.hintsUsed || game.hints === 0 || studying}>
          <Icon name="spark" size={17} /> {game.hintsUsed ? text.hintUsed : text.useHint + " (" + game.hints + ")"}
        </button>
        <button type="submit" className="cq-primary" disabled={!ready}>{text.confirm}</button>
      </div>
    </form>
  );
}
