import { controls } from "../data/levels";
import type { Messages } from "../data/messages";
import type { Direction } from "../types";

const directions = Object.keys(controls) as Direction[];

export function DirectionPad({ text, disabled, onMove }: {
  text: Messages;
  disabled: boolean;
  onMove: (direction: Direction) => void;
}) {
  return (
    <div className="fg-pad mx-auto grid w-full max-w-52 grid-cols-3 gap-2" role="group" aria-label={text.pad}>
      {directions.map((direction) => (
        <button
          className="fg-button fg-direction rounded-xl text-xl"
          data-key={direction}
          type="button"
          key={direction}
          aria-label={text.directions[direction]}
          disabled={disabled}
          onClick={() => onMove(direction)}
        >
          {controls[direction].symbol}
        </button>
      ))}
    </div>
  );
}
