import type { ReactNode } from 'react';
import type { Language } from '@/types';

/** Texte dans les deux langues, ou une seule chaîne utilisée pour les deux. */
export type LocalizedText = string | Record<Language, string>;

export function localize(text: LocalizedText, language: Language): string {
  return typeof text === 'string' ? text : text[language];
}

/**
 * Une activité proposée pendant le passage dans le tunnel (jeu ou quiz).
 * Les équipes jeu/quiz fournissent leur composant dans `content` :
 * l'interface se charge seulement de le proposer et de l'afficher.
 */
export interface TunnelActivity {
  id: string;
  kind: 'game' | 'quiz';
  title: LocalizedText;
  description: LocalizedText;
  /**
   * Le jeu ou le quiz lui-même. Absent = emplacement réservé affiché.
   * Sous forme de fonction, il reçoit `close` pour revenir au choix des activités.
   */
  content?: ReactNode | ((close: () => void) => ReactNode);
}

/** Les 3 emplacements par défaut : à remplacer par les vrais jeux et le quiz. */
export const DEFAULT_ACTIVITIES: TunnelActivity[] = [
  {
    id: 'game-1',
    kind: 'game',
    title: { fr: 'Jeu 1', en: 'Game 1' },
    description: { fr: 'Un premier jeu pour passer le temps sous la mer.', en: 'A first game to pass the time under the sea.' },
  },
  {
    id: 'game-2',
    kind: 'game',
    title: { fr: 'Jeu 2', en: 'Game 2' },
    description: { fr: 'Un deuxième jeu, à faire en famille.', en: 'A second game to play as a family.' },
  },
  {
    id: 'quiz',
    kind: 'quiz',
    title: { fr: 'Quiz', en: 'Quiz' },
    description: { fr: 'Testez vos connaissances sur le tunnel sous la Manche.', en: 'Test your knowledge of the Channel Tunnel.' },
  },
];
