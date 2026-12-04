import type { ReactNode } from "react";
import type { Visual as VisualId } from "../types";

const flagShapes: Partial<Record<VisualId, ReactNode>> = {
  fr: <><rect width="90" height="60" fill="#fff"/><path d="M0 0h30v60H0" fill="#183f9a"/><path d="M60 0h30v60H60" fill="#e23a4d"/></>,
  gb: <><rect width="90" height="60" fill="#08285e"/><path d="m0 0 90 60m0-60L0 60" stroke="white" strokeWidth="13"/><path d="m0 0 90 60m0-60L0 60" stroke="#ce1736" strokeWidth="4"/><path d="M45 0v60M0 30h90" stroke="white" strokeWidth="18"/><path d="M45 0v60M0 30h90" stroke="#ce1736" strokeWidth="10"/></>,
  jp: <><rect width="90" height="60" fill="#fff"/><circle cx="45" cy="30" r="16" fill="#bc1735"/></>,
  ca: <><rect width="90" height="60" fill="#fff"/><path fill="#db223c" d="M0 0h22v60H0zm68 0h22v60H68zM45 9l4 11 5-4-1 9 8-3-2 7 4 2-11 8 2 5-8-1v9h-2v-9l-8 1 2-5-11-8 4-2-2-7 8 3-1-9 5 4Z"/></>,
  ie: <><rect width="90" height="60" fill="white"/><path d="M0 0h30v60H0" fill="#149767"/><path d="M60 0h30v60H60" fill="#ef9049"/></>,
  it: <><rect width="90" height="60" fill="white"/><path d="M0 0h30v60H0" fill="#008453"/><path d="M60 0h30v60H60" fill="#ce2b37"/></>,
  de: <><rect width="90" height="60" fill="#ffce00"/><path d="M0 0h90v20H0" fill="#131313"/><path d="M0 20h90v20H0" fill="#df222b"/></>,
  se: <><rect width="90" height="60" fill="#0b6fa0"/><path d="M31 0v60M0 30h90" stroke="#ffcc2e" strokeWidth="9"/></>,
};

const landmarks: Partial<Record<VisualId, ReactNode>> = {
  eiffel: <><path d="M24 54q16-13 19-49h4q3 36 19 49M34 36h22m-17-12h12M30 43h30M34 54q11-16 22 0" fill="none" stroke="currentColor" strokeWidth="3"/><path d="m34 36 21 8m1-8-21 8m5-20 13 12m-3-12L37 36" stroke="currentColor"/></>,
  westminster: <><path d="M15 54V40h24v14M52 54V40h23v14M40 54V17h12v37L51 13 46 5l-5 8-1 4m-2 1h16M35 52h23" fill="none" stroke="currentColor" strokeWidth="2.5"/><circle cx="46" cy="28" r="4" fill="none" stroke="currentColor"/><path d="M46 25v3l2 1M19 43v8m6-8v8m41-8v8m5-8v8" stroke="currentColor"/></>,
  arc: <path d="M19 53V15h52v38H58V34a13 13 0 0 0-26 0v19Zm-2-39h56V8H17zm3 8h50M24 32h5m31 0h6M24 40h5m31 0h6" fill="none" stroke="currentColor" strokeWidth="2.8"/>,
  stones: <path d="M12 53h67M20 51l2-24 8-1-1 25m14 0V25l8 1 2 25M18 20l35-1 2 7-37 1Zm42 30 2-17 7 1-1 16m8-1 1-16h5l2 17m-24-20 23-1v5H60" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round"/>,
  pisa: <g transform="rotate(11 44 52)" fill="none" stroke="currentColor" strokeWidth="2"><path d="M31 53V13h27v40zM35 13V6h18v7M30 19h29m-29 7h29m-29 7h29m-29 7h29m-29 7h29"/><path d="M38 21v4m7-4v4m7-4v4m-14 3v4m7-4v4m7-4v4m-14 3v4m7-4v4m7-4v4m-14 3v4m7-4v4m7-4v4"/></g>,
  pyramid: <><path d="M6 51 44 8l39 43Zm38-43 12 43M14 43h61M23 34h44m-36-9h27" fill="none" stroke="currentColor" strokeWidth="2.5"/><path d="M44 8l39 43H56Z" fill="currentColor" opacity=".27"/></>,
};

export function QuizVisual({ visual, label }: { visual: VisualId; label: string }) {
  return <div className="cq-visual">
    <svg viewBox="0 0 90 60" role="img" aria-label={label} focusable="false">{flagShapes[visual] ?? landmarks[visual]}</svg>
  </div>;
}
