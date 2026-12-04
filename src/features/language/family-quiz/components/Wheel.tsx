import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { categories } from "../types";
import type { Language } from "../types";
import { categoryCopy } from "../data/copy";
import type { Copy } from "../data/copy";
import { Icon } from "./Icon";

export function Wheel({ language, text, position, hidden, animated, spin }: {
  language: Language; text: Copy; position: number; hidden: boolean; animated: boolean; spin: () => void;
}) {
  const [stage, setStage] = useState<"ready" | "spinning" | "landed">("ready");
  const turning = stage !== "ready";
  const sweep = categories.map((category, i) => categoryCopy[category].color + " " + i * 36 + "deg " + (i + 1) * 36 + "deg").join(",");
  const category = categoryCopy[categories[position]];

  useEffect(() => {
    if (stage === "ready") return;
    const timer = window.setTimeout(
      stage === "spinning" ? () => setStage("landed") : spin,
      stage === "spinning" && animated ? 1680 : stage === "landed" ? 650 : 0,
    );
    return () => window.clearTimeout(timer);
  }, [stage, animated, spin]);

  return (
    <section className="cq-wheel-stage cq-panel">
      <div>
        <p className="cq-kicker"><Icon name="compass" size={17} /> {text.wheel}</p>
        <h2>{stage === "landed" ? (hidden ? text.mystery : category.title[language]) : turning ? text.spinning : text.chooseSpin}</h2>
        <div role="status" className="cq-wheel-result">{turning && !hidden ? category.title[language] : " "}</div>
        <button type="button" className="cq-primary cq-spin" disabled={turning} onClick={() => setStage("spinning")}>
          <Icon name="compass" size={20} /> {turning ? text.spinning : text.spin}
        </button>
      </div>
      <div className="cq-wheel-frame" aria-hidden="true">
        <span className="cq-pointer" />
        <div className="cq-wheel" data-spinning={turning} style={{
          background: "conic-gradient(from -18deg, " + sweep + ")",
          "--cq-angle": 1440 + (360 - position * 36) + "deg",
        } as CSSProperties}>
          {categories.map((key, index) => {
            const info = categoryCopy[key];
            const angle = index * Math.PI / 5;
            return (
              <span key={key} className="cq-wheel-icon" style={{
                left: 50 + Math.sin(angle) * 35 + "%", top: 50 - Math.cos(angle) * 35 + "%",
              }}>
                <Icon name={hidden && turning ? "lock" : info.icon} size={18} />
                <span>{hidden && turning ? "?" : info.short[language]}</span>
              </span>
            );
          })}
        </div>
        <div className="cq-hub"><Icon name={hidden && turning ? "lock" : "train"} size={27} /></div>
      </div>
    </section>
  );
}
