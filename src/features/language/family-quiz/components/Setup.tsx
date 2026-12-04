import { useState } from "react";
import { difficultyLabels, modes } from "../data/copy";
import type { Copy } from "../data/copy";
import type { Difficulty, Language, Length, Mode, Player, Settings } from "../types";
import { Icon } from "./Icon";

export const avatars = ["train", "wave", "compass", "spark", "flag", "tower"] as const;

export function Setup({ language, text, active, start }: {
  language: Language; text: Copy; active: boolean; start: (settings: Settings) => void;
}) {
  const [mode, setMode] = useState<Mode>("solo");
  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [length, setLength] = useState<Length>(10);
  const [count, setCount] = useState(2);
  const [timer, setTimer] = useState(false);
  const [people, setPeople] = useState<Player[]>(() => Array.from({ length: 4 }, (_, index) => ({ name: "", avatar: index, score: 0 })));

  function update(index: number, player: Player) {
    setPeople((previous) => previous.map((person, i) => i === index ? player : person));
  }

  return (
    <form className="cq-panel cq-setup" onSubmit={(event) => {
      event.preventDefault();
      start({
        mode, difficulty, length, timer, players: people.slice(0, mode === "solo" ? 1 : count)
          .map((player, index) => ({ ...player, name: player.name.trim() || text.player + " " + (index + 1) })),
      });
    }}>
      <h2>{text.setup}</h2>
      <fieldset>
        <legend>{text.mode}</legend>
        <div className="cq-modes grid gap-2 sm:grid-cols-3">
          {(Object.keys(modes) as Mode[]).map((key) => (
            <button className="cq-mode" type="button" aria-pressed={mode === key} key={key} onClick={() => setMode(key)}>
              <Icon name={modes[key].icon} />
              <strong>{modes[key].title[language]}</strong>
              <span>{modes[key].description[language]}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="cq-setup-details grid gap-5 md:grid-cols-2">
        <fieldset>
          <legend>{text.difficulty}</legend>
          <div className="cq-pills">
            {difficultyLabels.map((item, index) => (
              <button key={item.fr} type="button" className="cq-secondary" aria-pressed={difficulty === index}
                onClick={() => setDifficulty(index as Difficulty)}>{item[language]}</button>
            ))}
          </div>
          <p className="cq-muted">{text.ramp}</p>
        </fieldset>

        <fieldset>
          <legend>{text.length}</legend>
          <div className="cq-pills">
            {([10, 20, 30] as const).map((size) => (
              <button key={size} className="cq-secondary" type="button" aria-pressed={length === size}
                onClick={() => setLength(size)}>{size}</button>
            ))}
          </div>
        </fieldset>
      </div>

      <fieldset>
        <legend>{text.players}</legend>
        {mode !== "solo" && <div className="cq-pills cq-count">
          {[2,3,4].map((size) => <button className="cq-secondary" key={size} type="button" aria-pressed={count === size}
            onClick={() => setCount(size)}>{size} {text.players.toLowerCase()}</button>)}
        </div>}
        <div className="grid gap-2 sm:grid-cols-2">
          {people.slice(0, mode === "solo" ? 1 : count).map((player, index) => (
            <div className="cq-person" key={index}>
              <span className="cq-avatar"><Icon name={avatars[player.avatar]} size={21} /></span>
              <label><span>{text.alias} {index + 1}</span>
                <input value={player.name} maxLength={24} placeholder={text.player + " " + (index + 1)}
                  onChange={(event) => update(index, { ...player, name: event.currentTarget.value })} />
              </label>
              <label><span>{text.avatar}</span>
                <select value={player.avatar} aria-label={text.avatar + " " + (index + 1)}
                  onChange={(event) => update(index, { ...player, avatar: Number(event.currentTarget.value) })}>
                  {avatars.map((avatar, i) => <option value={i} key={avatar}>{i + 1}</option>)}
                </select>
              </label>
            </div>
          ))}
        </div>
      </fieldset>

      <label className="cq-toggle"><input type="checkbox" checked={timer} onChange={(event) => setTimer(event.currentTarget.checked)} /> {text.timer}</label>
      {active && <p className="cq-hint">{text.newConfirm}</p>}
      <button type="submit" className="cq-primary"><Icon name="train" size={21} /> {text.start}</button>
    </form>
  );
}
