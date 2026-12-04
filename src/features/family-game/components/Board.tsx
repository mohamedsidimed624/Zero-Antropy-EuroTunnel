import { useId, useRef } from "react";
import { levels, controls } from "../data/levels";
import { getCollisionDistance } from "../hooks/gameLogic";
import type { Messages } from "../data/messages";
import type { Run, ArrowPath } from "../types";

interface BoardProps {
  run: Run;
  text: Messages;
  instructionsId: string;
  onRemove: (arrowId: number) => void;
  hintId?: number | null;
}

export function Board({
  run,
  text,
  instructionsId,
  onRemove,
  hintId,
}: BoardProps) {
  const level = levels[run.level];
  const markerId = useId();
  const size = 25;

  const animating = useRef(false);

async function animateArrow(
  arrow: ArrowPath,
  element: SVGGElement
) {
  if (animating.current || run.phase !== "playing") {
    return;
  }

  animating.current = true;

  const collision = getCollisionDistance(
    level,
    arrow,
    run.removed
  );

  const [dx, dy] = controls[arrow.direction].vector;

  const distance = collision === null
    ? Math.max(level.columns, level.rows) * size + 100
    : Math.max(0, collision * size - 10);

  const x = dx * distance;
  const y = dy * distance;

  const target = `translate(${x}px, ${y}px)`;

  try {
    if (collision === null) {
      // Sortie libre
      await element.animate(
        [
          { transform: "translate(0px, 0px)", opacity: 1 },
          { transform: target, opacity: 0 }
        ],
        {
          duration: 650,
          easing: "ease-in",
          fill: "forwards"
        }
      ).finished;

    } else {
      // Collision, tremblement et retour
      await element.animate(
        [
          { transform: "translate(0px, 0px)" },
          { transform: target },
          {
            transform: `translate(${x - dx * 6}px, ${y - dy * 6}px)`,
            filter: "brightness(1.5) sepia(1) saturate(8)"
          },
          { transform: target },
          {
            transform: `translate(${x - dx * 6}px, ${y - dy * 6}px)`
          },
          { transform: "translate(0px, 0px)" }
        ],
        {
          duration: 600,
          easing: "ease-in-out"
        }
      ).finished;
    }

    if (element.isConnected) {
      onRemove(arrow.id);
    }
  } finally {
    animating.current = false;
  }
}
  const padding =10;

  const width = (level.columns - 1) * size + padding * 2;
  const height = (level.rows - 1) * size + padding * 2;

  return (
    <div
      className="fg-arrow-board"
      role="group"
      aria-label={text.board}
      aria-describedby={instructionsId}
      style={{
        background: "#eee7d5",
        borderRadius: "20px",
        padding: "12px",
      }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: "100%",
          maxHeight: "500px",
          display: "block",
        }}
      >
      <defs>
  <marker
    id={markerId}
    markerWidth="18"
    markerHeight="18"
    viewBox="0 0 18 18"
    refX="17"
    refY="9"
    orient="auto"
    markerUnits="userSpaceOnUse"
  >
    <polygon
      points="0,1 18,9 0,17"
      fill="#494136"
    />
  </marker>

  <marker
    id={`${markerId}-hint`}
    markerWidth="18"
    markerHeight="18"
    viewBox="0 0 18 18"
    refX="17"
    refY="9"
    orient="auto"
    markerUnits="userSpaceOnUse"
  >
    <polygon
      points="0,1 18,9 0,17"
      fill="#16a34a"
    />
  </marker>
</defs>
        {level.arrows
          .filter((arrow) => !run.removed.includes(arrow.id))
          .map((arrow) => {
            const isHint = hintId === arrow.id;

            const path = arrow.points
              .map(
                (point, index) =>
                  `${index === 0 ? "M" : "L"} ${
                    point.x * size + padding
                  } ${point.y * size + padding}`
              )
              .join(" ");

            return (
             <g
  key={arrow.id}
  role="button"
  aria-label={`${arrow.id} · ${text.board}`}
  aria-disabled={run.phase !== "playing"}
  tabIndex={run.phase === "playing" ? 0 : -1}
  style={{
    cursor:
      run.phase === "playing"
        ? "pointer"
        : "default",
  }}
  onClick={(event) => {
    if (run.phase === "playing") {
      void animateArrow(arrow, event.currentTarget);
    }
  }}
  onKeyDown={(event) => {
    if (
      run.phase === "playing" &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      void animateArrow(arrow, event.currentTarget);
    }
  }}
>
              
                <path
                  d={path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="22"
                />

                <path
                  d={path}
                  fill="none"
                 stroke={isHint ? "#16a34a" : "#494136"}
                strokeWidth={isHint ? 4 : 2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  markerEnd={
                    isHint
                      ? `url(#${markerId}-hint)`
                      : `url(#${markerId})`
                  }
                />
              </g>
            );
          })}
      </svg>
    </div>
  );
}
