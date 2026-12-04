import { useLanguage } from '../../../hooks/useLanguage';
import { useLiveJourney } from '../../../hooks/useLiveJourney';
import { useTheme } from '../../../hooks/useTheme';
import { useTraversal } from '../../../hooks/useTraversal';
import { TUNNEL_END, TUNNEL_START } from '../stages';

// Géométrie de la carte (unités du viewBox 800 × 290).
const SURFACE_Y = 97; // centre du train quand il roule en surface
const PORTAL_FR_X = 160;
const PORTAL_UK_X = 640;
const TUNNEL_CTRL_Y = 400; // point de contrôle de la courbe : plus grand = tunnel plus profond
const SEA = { x: 200, width: 400, top: 108, bottom: 140 };
const CAR_LENGTH = 30; // distance entre deux voitures, en unités du dessin

/**
 * Point du trajet pour une position p (0 → 1).
 *  - surface France : ligne droite jusqu'au portail
 *  - tunnel : courbe de Bézier quadratique qui passe SOUS la mer
 *  - surface Royaume-Uni : ligne droite après le portail
 */
export function pointOnRoute(p: number): { x: number; y: number } {
  if (p <= TUNNEL_START) {
    return { x: 95 + (p / TUNNEL_START) * (PORTAL_FR_X - 95), y: SURFACE_Y };
  }
  if (p >= TUNNEL_END) {
    return { x: PORTAL_UK_X + ((p - TUNNEL_END) / (1 - TUNNEL_END)) * (770 - PORTAL_UK_X), y: SURFACE_Y };
  }
  const t = (p - TUNNEL_START) / (TUNNEL_END - TUNNEL_START);
  return {
    x: PORTAL_FR_X + (PORTAL_UK_X - PORTAL_FR_X) * t,
    y: SURFACE_Y + 2 * t * (1 - t) * (TUNNEL_CTRL_Y - SURFACE_Y),
  };
}

/** Les voitures peuvent dépasser un peu les extrémités de la voie (sur le quai). */
const clampP = (v: number) => Math.min(1.2, Math.max(-0.2, v));

/** Locomotive + 2 voitures posées sur les rails, à distance constante, tournées selon la pente. */
function placeCars(position: number, direction: 1 | -1) {
  const cars: { x: number; y: number; angle: number }[] = [];
  let p = position;
  for (let i = 0; i < 3; i += 1) {
    if (i > 0) {
      const prev = cars[i - 1];
      for (let step = 0; step < 120; step += 1) {
        p = clampP(p - direction * 0.001);
        const q = pointOnRoute(p);
        if (Math.hypot(q.x - prev.x, q.y - prev.y) >= CAR_LENGTH) break;
      }
    }
    const point = pointOnRoute(p);
    const ahead = pointOnRoute(clampP(p + direction * 0.003));
    const behind = pointOnRoute(clampP(p - direction * 0.003));
    cars.push({ ...point, angle: (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI });
  }
  return cars;
}

/** Carte animée de la traversée, mise à jour en temps réel. */
export function CrossingMap() {
  const { t } = useLanguage();
  const { isTunnel } = useTheme();
  const { stages, currentIndex, currentStage } = useTraversal();
  const live = useLiveJourney();

  // C'est le train qui avance : le décor et les rails restent fixes.
  const cars = placeCars(live.position, live.goingBack ? -1 : 1);
  const tunnelPath = `M${PORTAL_FR_X} ${SURFACE_Y} Q400 ${TUNNEL_CTRL_Y} ${PORTAL_UK_X} ${SURFACE_Y}`;

  return (
    <figure
      className="relative overflow-hidden rounded-2xl border border-[color:var(--tr-border)] bg-[var(--tr-surface)] shadow-[var(--tr-shadow)]"
      aria-label={t('map.aria', { stage: currentStage ? t(currentStage.titleKey) : t('status.idle') })}
    >
      <svg viewBox="0 0 800 290" className="block h-auto w-full" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="tr-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--tr-sea)" />
            <stop offset="1" stopColor="var(--tr-sea-2)" />
          </linearGradient>
          <linearGradient id="tr-headlight" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="tr-sea-clip">
            <rect x={SEA.x} y={SEA.top} width={SEA.width} height={SEA.bottom - SEA.top} />
          </clipPath>
        </defs>

        {/* Sous-sol */}
        <rect x="0" y={SEA.bottom} width="800" height={290 - SEA.bottom} fill="var(--tr-surface-2)" />

        {/* Mer */}
        <rect x={SEA.x} y={SEA.top} width={SEA.width} height={SEA.bottom - SEA.top} fill="url(#tr-sea)" />
        <g clipPath="url(#tr-sea-clip)">
          <path
            className="tr-waves"
            d={Array.from({ length: 13 }, (_, i) => `M${180 + i * 40} 116 q10 -5 20 0 t20 0`).join(' ')}
            stroke="var(--tr-surface)"
            strokeOpacity="0.7"
            strokeWidth="2"
            fill="none"
          />
        </g>

        {/* Terres (au-dessus du niveau de la mer) */}
        <path d={`M0 104 H${SEA.x - 4} L${SEA.x + 6} ${SEA.bottom} H0 Z`} fill="var(--tr-land-fr)" />
        <path d={`M800 104 H${SEA.x + SEA.width + 4} L${SEA.x + SEA.width - 6} ${SEA.bottom} H800 Z`} fill="var(--tr-land-uk)" />

        {/* Voies en surface */}
        <path d={`M20 104 H${PORTAL_FR_X}`} stroke="var(--tr-muted)" strokeWidth="2" />
        <path d={`M${PORTAL_UK_X} 104 H780`} stroke="var(--tr-muted)" strokeWidth="2" />

        {/* Tunnel sous la mer (lampes fixes) */}
        <path d={tunnelPath} stroke="var(--tr-border)" strokeWidth="18" fill="none" strokeLinecap="round" />
        <path
          d={tunnelPath}
          stroke="var(--tr-tunnel)"
          strokeWidth="2"
          strokeDasharray="4 16"
          fill="none"
          opacity={isTunnel ? 1 : 0.5}
        />

        {/* Portails du tunnel */}
        {[PORTAL_FR_X, PORTAL_UK_X].map((x) => (
          <path key={x} d={`M${x - 12} 106 A12 12 0 0 1 ${x + 12} 106 Z`} fill="var(--tr-text)" opacity="0.75" />
        ))}

        {/* Étapes */}
        {stages.map((s, i) => {
          // Pas de point pour la pause familiale (même endroit que l'entrée) ni pour le retour (même endroit que le départ).
          if (s.type === 'frenchReturn' || s.type === 'familyBreak') return null;
          const p = pointOnRoute(s.mapPosition);
          const done = i <= currentIndex;
          return (
            <circle
              key={s.type}
              cx={p.x}
              cy={p.y}
              r="5"
              fill={done ? 'var(--tr-accent)' : 'var(--tr-surface)'}
              stroke="var(--tr-accent)"
              strokeWidth="2"
            />
          );
        })}

        {/* Train : locomotive + 2 voitures qui suivent la courbe des rails */}
        <g>
          {cars.map((car, i) => (
            <g key={i} transform={`translate(${car.x.toFixed(2)} ${car.y.toFixed(2)}) rotate(${car.angle.toFixed(2)})`}>
              {i === 0 && isTunnel && (
                // Phare : le faisceau éclaire le tunnel devant la locomotive.
                <path d="M14 -3 L70 -16 L70 16 L14 3 Z" fill="url(#tr-headlight)" />
              )}
              {i === 0 ? (
                <path d="M-13 -7 H6 Q14 -7 15 0 Q14 7 6 7 H-13 Z" fill="var(--tr-accent)" />
              ) : (
                <rect x="-13" y="-7" width="26" height="14" rx="3" fill="var(--tr-accent)" opacity={i === 1 ? 0.9 : 0.8} />
              )}
              <rect x={i === 0 ? 2 : -9} y="-4" width={i === 0 ? 8 : 18} height="4" rx="1.5" fill="var(--tr-accent-contrast)" opacity="0.85" />
            </g>
          ))}
        </g>

        {/* Libellés */}
        <g fontFamily="inherit" fill="var(--tr-text)">
          <text x="20" y="34" fontSize="16" fontWeight="700">{t('map.france')}</text>
          <text x="20" y="52" fontSize="12" fill="var(--tr-muted)">{t('map.coquelles')}</text>
          <text x="780" y="34" fontSize="16" fontWeight="700" textAnchor="end">{t('map.uk')}</text>
          <text x="780" y="52" fontSize="12" fill="var(--tr-muted)" textAnchor="end">{t('map.folkestone')}</text>
          <text x="400" y="132" fontSize="12" fill="#ffffff" opacity="0.9" textAnchor="middle" fontStyle="italic">
            {t('map.channel')}
          </text>
          <text x="400" y="280" fontSize="11" fill="var(--tr-muted)" textAnchor="middle" letterSpacing="1">
            {t('map.tunnel').toUpperCase()}
          </text>
        </g>
      </svg>
    </figure>
  );
}
