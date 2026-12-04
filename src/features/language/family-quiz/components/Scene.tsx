import { useId } from "react";

export function Scene({ progress = 0, arrived = false, label }: { progress?: number; arrived?: boolean; label: string }) {
  const id = useId();
  return (
    <div className="cq-scene">
      <svg viewBox="0 0 720 300" className="cq-scene-svg" role="img" aria-label={label}>
        <defs>
          <linearGradient id={id + "sea"} x2="0" y2="1">
            <stop stopColor="#214f52"/><stop offset=".45" stopColor="#0e3f4c"/><stop offset="1" stopColor="#091c2a"/>
          </linearGradient>
          <linearGradient id={id + "rail"} x2="0" y2="1">
            <stop stopColor="#365564"/><stop offset="1" stopColor="#091923"/>
          </linearGradient>
          <linearGradient id={id + "body"} x2="0" y2="1">
            <stop stopColor="#fff4cd"/><stop offset="1" stopColor="#85aeb4"/>
          </linearGradient>
          <pattern id={id + "grain"} width="25" height="25" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".8" fill="#d4f7e5" opacity=".19"/>
          </pattern>
        </defs>
        <rect width="720" height="300" fill={"url(#" + id + "sea)"}/>
        <path fill="#62a08e" opacity=".28" d="M0 44q65-17 140 0t140 0t160 0t160 0t120 0v34q-85 15-170 0t-165 0t-162 0t-167 0L0 78Z"/>
        <path fill="none" stroke="#a6ddbb" strokeOpacity=".35" d="M0 46q65-17 140 0t140 0t160 0t160 0t120 0"/>
        <path fill="#143039" d="M0 151q101-35 233 2t243 6 244-22V300H0Z"/>
        <path fill="#1d3a3c" d="M0 157q101-35 233 2t243 6 244-22v12q-111 40-234 26t-251-2Q100 145 0 175Z"/>
        <path fill={"url(#" + id + "rail)"} d="M51 258v-8a49 49 0 0 1 49-49h520a49 49 0 0 1 49 49v8Z"/>
        <path fill="#07151e" d="M64 258v-6a39 39 0 0 1 39-39h514a39 39 0 0 1 39 39v6Z"/>
        {[101,147,193,239,285,331,377,423,469,515,561,607].map((x) => <g key={x}>
          <path d={"M" + x + " 222v22"} stroke="#1c4b55"/>
          <rect x={x} y="222" width="7" height="2.6" rx="1.3" fill="#79dcce" opacity=".8"/>
        </g>)}
        <path d="M63 255h594m-594 7h594" stroke="#658486" strokeWidth="2" opacity=".7"/>
        <rect width="720" height="300" fill={"url(#" + id + "grain)"} />
        {[ [120,126,3], [164,98,5], [288,122,2], [510,93,4], [590,128,3], [560,105,2] ].map(([x,y,r]) =>
          <circle key={x} cx={x} cy={y} r={r} className="cq-bubble" style={{ animationDelay: -(x % 6) + "s" }} fill="none" stroke="#9ce7d1" strokeOpacity=".5"/>
        )}
        <g className="cq-train-position" style={{ transform: "translate(" + (75 + 460 * Math.min(1, progress)) + "px,224px)" }}>
          <g className={arrived ? "cq-train cq-arrived" : "cq-train"}>
            <path d="M0 3h86q14 0 24 11l9 11H0Z" fill={"url(#" + id + "body)"}/>
            <path d="M0 17h109l9 8H0Z" fill="#41ac9f"/>
            <path d="M83 7q13 0 21 9H83Z" fill="#143543"/>
            {[8,23,38,53,68].map((x) => <rect key={x} x={x} y="8" width="9" height="7" rx="2" fill="#143543"/>)}
            <circle cx="18" cy="26" r="5" fill="#09161d"/><circle cx="96" cy="26" r="5" fill="#09161d"/>
            <circle cx="110" cy="21" r="2.4" fill="#ffdd79"/>
          </g>
        </g>
      </svg>
    </div>
  );
}
