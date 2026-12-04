import type { Language } from './language';
import type { Theme } from './theme';

/**
 * Props of the family game entry component (`FamilyGame` from `@/features/family-game`).
 *
 * Contract owner: Developer 3 (Mini-game & Integration).
 * The game must not read global state: whoever embeds it (the /family-break route,
 * or the traversal `familyBreak` event) passes the language and an exit callback.
 */
export interface FamilyGameProps {
  language: Language;
  onExit: () => void;
  /** Optional: without it the game follows the markers of the page around it. */
  theme?: Theme;
}
