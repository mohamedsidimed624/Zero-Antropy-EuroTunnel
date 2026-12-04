import { DEFAULT_ACTIVITIES, type TunnelActivity } from '../features/traversal';
import { GameFrame } from './GameFrame';

/** Adresse du jeu, servi tel quel depuis public/games/ (fonctionne aussi hors ligne une fois mis en cache). */
const SHUTTLE_RUSH_URL = `${import.meta.env.BASE_URL}games/shuttle-rush/index.html`;

/**
 * Les activités proposées automatiquement à l'entrée du tunnel.
 * - Jeu 1 : Shuttle Rush (le jeu de train).
 * - Jeu 2 et Quiz : emplacements réservés, à remplacer quand ils seront prêts
 *   (même principe : mettre le jeu dans public/games/<nom>/ et ajouter un GameFrame).
 */
export const TUNNEL_ACTIVITIES: TunnelActivity[] = [
  {
    id: 'shuttle-rush',
    kind: 'game',
    title: 'Shuttle Rush',
    description: {
      fr: 'Fonce dans le tunnel : change de voie, esquive les obstacles et réponds aux quiz.',
      en: 'Race through the tunnel: switch lanes, dodge obstacles and answer quizzes.',
    },
    content: <GameFrame src={SHUTTLE_RUSH_URL} title="Shuttle Rush" />,
  },
  DEFAULT_ACTIVITIES[1],
  DEFAULT_ACTIVITIES[2],
];
