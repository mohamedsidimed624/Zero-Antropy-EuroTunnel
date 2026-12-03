import type { Language } from '@/types';

/**
 * The game's own bilingual texts. The game receives `language` as a prop
 * (see FamilyGameProps) so it stays self-contained and embeddable anywhere.
 */
export interface FamilyGameStrings {
  title: string;
  description: string;
  comingSoon: string;
  exit: string;
}

export const FAMILY_GAME_STRINGS: Record<Language, FamilyGameStrings> = {
  en: {
    title: 'Family break',
    description: 'A bilingual mini-game for the whole family is on its way.',
    comingSoon: 'Coming soon',
    exit: 'Back to the journey',
  },
  fr: {
    title: 'Pause en famille',
    description: 'Un mini-jeu bilingue pour toute la famille arrive bientôt.',
    comingSoon: 'Bientôt disponible',
    exit: 'Retour au voyage',
  },
};
