import { TUNNEL_END, TUNNEL_START } from './stages';

// Géométrie de la carte (unités du viewBox 800 × 290).
export const SURFACE_Y = 97; // centre du train quand il roule en surface
export const PORTAL_FR_X = 160;
export const PORTAL_UK_X = 640;
export const TUNNEL_CTRL_Y = 400; // point de contrôle de la courbe : plus grand = tunnel plus profond
export const SEA = { x: 200, width: 400, top: 108, bottom: 140 };
export const CAR_LENGTH = 30; // distance entre deux voitures, en unités du dessin

/**
 * Point du trajet pour une position p (0 → 1).
 *  - surface France : ligne droite jusqu'au portail
 *  - tunnel : courbe de Bézier quadratique qui passe SOUS la mer
 *  - surface Royaume-Uni : ligne droite après le portail
 */
export function pointOnRoute(p: number): { x: number; y: number } {
  if (p <= TUNNEL_START) {
    return { x: 70 + (p / TUNNEL_START) * (PORTAL_FR_X - 70), y: SURFACE_Y };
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
