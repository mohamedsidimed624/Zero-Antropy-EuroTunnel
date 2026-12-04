import type { TunnelActivity } from '../activities';
import { ArrowPuzzleActivity, QuizActivity } from './FamilyActivities';
import { GameFrame } from './GameFrame';

/** Adresse du jeu, servi tel quel depuis public/games/ (fonctionne aussi hors ligne une fois mis en cache). */
const SHUTTLE_RUSH_URL = `${import.meta.env.BASE_URL}games/shuttle-rush/index.html`;

/**
 * Les activités proposées automatiquement à l'entrée du tunnel.
 * - Jeu 1 : Shuttle Rush (le jeu de train), servi depuis public/games/.
 * - Jeu 2 et Quiz : le jeu des flèches et le quiz de la pause en famille.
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
  {
    id: 'arrow-puzzle',
    kind: 'game',
    title: { fr: 'Jeu des flèches', en: 'Arrow puzzle' },
    description: {
      fr: 'Résolvez les labyrinthes et libérez toutes les flèches.',
      en: 'Solve the mazes and free every arrow.',
    },
    content: (close) => <ArrowPuzzleActivity onExit={close} />,
  },
  {
    id: 'quiz',
    kind: 'quiz',
    title: { fr: 'Quiz familial', en: 'Family Quiz' },
    description: {
      fr: 'Testez vos connaissances avec des questions interactives.',
      en: 'Test your knowledge with interactive questions.',
    },
    content: (close) => <QuizActivity onExit={close} />,
  },
];
