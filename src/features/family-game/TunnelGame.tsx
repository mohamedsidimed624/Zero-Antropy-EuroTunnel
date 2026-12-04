import { useEffect, useRef } from "react";
import {
  createTunnelGame,
  type GameResult,
  type GameState,
  type TunnelGameHandle,
} from "./tunnelGameEngine";

export interface TunnelGameProps {
  /** Classes Tailwind supplémentaires pour le conteneur. */
  className?: string;
  /** Appelé à la fin de chaque partie (score, détail, record…). */
  onFinish?: (result: GameResult) => void;
  /** Appelé à chaque changement d'écran : title | playing | paused | result. */
  onStateChange?: (state: GameState) => void;
  /** Coupe le son (modifiable à chaud). */
  muted?: boolean;
  /** Mode démo pour le jury : les obstacles ne font pas perdre de vie. */
  invincible?: boolean;
}

/**
 * Shuttle Rush — Mission sous la Manche (runner arcade 3D).
 * Le conteneur prend toute la largeur disponible en 16/9 ; change `className`
 * (ex. "h-[70vh] aspect-auto") pour une autre taille.
 */
export default function TunnelGame({ className = "", onFinish, onStateChange, muted = false, invincible = false }: TunnelGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<TunnelGameHandle | null>(null);
  const callbacks = useRef({ onFinish, onStateChange });
  useEffect(() => {
    callbacks.current = { onFinish, onStateChange };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const game = createTunnelGame(canvas, {
      muted,
      invincible,
      onFinish: (r) => callbacks.current.onFinish?.(r),
      onStateChange: (s) => callbacks.current.onStateChange?.(s),
    });
    gameRef.current = game;
    return () => {
      game.destroy();
      gameRef.current = null;
    };
    // Le jeu est créé une seule fois ; `muted` est synchronisé ci-dessous.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    gameRef.current?.setMuted(muted);
  }, [muted]);

  return (
    <div
      className={`relative w-full aspect-video overflow-hidden rounded-2xl bg-slate-950 shadow-2xl ring-1 ring-white/10 ${className}`}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label="Jeu Shuttle Rush : traverse le tunnel sous la Manche"
        className="absolute inset-0 h-full w-full touch-none select-none outline-none"
      />
    </div>
  );
}
