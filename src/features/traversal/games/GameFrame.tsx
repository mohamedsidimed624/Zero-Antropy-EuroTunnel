import { useRef } from 'react';
import { useTraversalText } from '../hooks/useTraversalText';

/**
 * Affiche un jeu autonome (une page HTML) dans l'interface, sans modifier le jeu.
 * Le jeu tourne dans un cadre (iframe) : il garde son propre code, ses touches et son score.
 */
export function GameFrame({ src, title }: { src: string; title: string }) {
  const { language } = useTraversalText();
  const frame = useRef<HTMLIFrameElement>(null);

  const fullscreen = () => {
    try {
      void frame.current?.requestFullscreen?.();
    } catch {
      /* plein écran refusé par le navigateur : on ignore */
    }
  };

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-[color:var(--tr-border)] bg-black">
        <iframe
          ref={frame}
          src={src}
          title={title}
          className="block aspect-video w-full"
          allow="fullscreen"
          // Le jeu reçoit le focus dès qu'on clique dedans (clavier et tactile).
          onLoad={() => frame.current?.contentWindow?.focus()}
        />
      </div>
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          onClick={fullscreen}
          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[color:var(--tr-accent)] outline-none hover:bg-[var(--tr-accent-soft)] focus-visible:ring-2 focus-visible:ring-[color:var(--tr-accent)]"
        >
          {language === 'fr' ? 'Plein écran' : 'Full screen'}
        </button>
      </div>
    </div>
  );
}
