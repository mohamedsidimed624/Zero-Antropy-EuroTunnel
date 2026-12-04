/** Scales of the arches, from the entrance (1) to the far end of the tunnel. */
const ARCHES = [1, 0.76, 0.57, 0.42, 0.3, 0.21, 0.14];
const CX = 300;
const CY = 340;

function archPath(scale: number): string {
  const width = 280 * scale;
  const height = 220 * scale;
  const spring = CY - height * 0.2;
  return `M${CX - width} ${CY + height}V${spring}A${width} ${width} 0 0 1 ${CX + width} ${spring}V${CY + height}`;
}

/** The undersea tunnel seen as a passage through time. Decorative. */
export function TunnelScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 580" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="home-portal">
          <stop offset="0" stopColor="#fff4da" />
          <stop offset="0.35" stopColor="#e8bb6e" stopOpacity="0.75" />
          <stop offset="1" stopColor="#e8bb6e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={CX} cy={CY} r="90" fill="url(#home-portal)" />
      {ARCHES.map((scale, index) => (
        <path
          key={scale}
          d={archPath(scale)}
          className="home-ring"
          style={{ animationDelay: `${(ARCHES.length - index) * -0.7}s` }}
          stroke={index % 2 ? '#93c5fd' : '#3b82f6'}
          strokeWidth={14 * scale + 1}
          strokeLinecap="round"
        />
      ))}
      <path
        d={`M110 575L${CX - 14} ${CY + 24}M490 575L${CX + 14} ${CY + 24}`}
        stroke="#e2e8f0"
        strokeOpacity="0.6"
        strokeWidth="3"
      />
      <path
        d="M135 530h330M178 480h244M213 438h174M240 406h120M262 386h76"
        stroke="#e2e8f0"
        strokeOpacity="0.25"
        strokeWidth="3"
      />
    </svg>
  );
}
