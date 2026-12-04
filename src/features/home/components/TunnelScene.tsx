/** Scales of the arches, from the entrance (1) to the far end of the tunnel. */
const ARCHES = [1, 0.78, 0.6, 0.46, 0.35];
const CX = 300;
const CY = 300;

function archPath(scale: number): string {
  const width = 280 * scale;
  const height = 220 * scale;
  const spring = CY - height * 0.2;
  return `M${CX - width} ${CY + height}V${spring}A${width} ${width} 0 0 1 ${CX + width} ${spring}V${CY + height}`;
}

/** A train coming out of the undersea tunnel. Decorative. */
export function TunnelScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 -36 600 566" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="home-glow">
          <stop offset="0" stopColor="#7dd3fc" stopOpacity="0.7" />
          <stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="home-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8fafc" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="home-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fef3c7" stopOpacity="0.4" />
          <stop offset="1" stopColor="#fef3c7" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle cx={CX} cy={CY} r="200" fill="url(#home-glow)" />
      {ARCHES.map((scale, index) => (
        <path
          key={scale}
          d={archPath(scale)}
          className="home-ring"
          style={{ animationDelay: `${(ARCHES.length - index) * -0.8}s` }}
          stroke={index % 2 ? '#7dd3fc' : '#3b82f6'}
          strokeWidth={14 * scale + 1}
          strokeLinecap="round"
        />
      ))}

      <path d="M130 522L266 384M470 522L334 384" stroke="#e2e8f0" strokeOpacity="0.7" strokeWidth="4" />
      <path d="M156 496h288M188 464h224M218 434h164" stroke="#e2e8f0" strokeOpacity="0.3" strokeWidth="5" />
      <path d="M258 366L150 530h100zM342 366l108 164H350z" fill="url(#home-beam)" />

      <g transform={`translate(${CX} ${CY})`}>
        <g className="home-train">
          <path
            d="M-70 62V-30C-70-76-40-92 0-92s70 16 70 62v92q0 18-18 18h-104q-18 0-18-18z"
            fill="url(#home-body)"
          />
          <path d="M-52-28C-50-60-30-72 0-72s50 12 52 44v22H-52z" fill="#0b1b33" />
          <path d="M0-72V-6" stroke="#475569" strokeWidth="3" />
          <path d="M-70 14H70V30H-70z" fill="#1d4ed8" />
          <circle cx="-42" cy="52" r="11" fill="#fef3c7" />
          <circle cx="42" cy="52" r="11" fill="#fef3c7" />
          <path d="M-18 52h36" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
