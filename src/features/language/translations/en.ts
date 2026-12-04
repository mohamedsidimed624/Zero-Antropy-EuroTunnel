/**
 * English dictionary — the reference: every key added here must also be added to fr.ts
 * (TypeScript fails the build otherwise).
 * Key format: `<area>.<name>`.
 */
export const en = {
  'app.subtitle': 'Your journey continues, even offline.',

  'a11y.skipToContent': 'Skip to content',

  'nav.label': 'Main navigation',
  'nav.home': 'Home',
  'nav.traversal': 'Crossing',
  'nav.familyBreak': 'Family break',

  'home.eyebrow': "La Nuit de l'Info 2026 · Getlink challenge",
  'home.route': 'Folkestone ⇄ Calais · about 35 minutes',
  'home.actions': 'Start here',
  'home.traversal.title': 'Start the crossing',
  'home.traversal.description': 'Follow your journey through the Channel Tunnel, step by step.',
  'home.familyBreak.title': 'Family break',
  'home.familyBreak.description': 'A bilingual game to share with the whole family during the trip.',
  'home.module': 'A module of the Museum of Humanity’s achievements',
  'home.description': 'Your crossing companion: follow the trip step by step and share a family break, even without a connection.',
  'home.backToMuseum': 'Back to the museum',
  'home.familyBreak.cta': 'Choose a game',
  'home.preferences': 'Display preferences',

  'traversal.title': 'Crossing timeline',
  'traversal.placeholder':
    'The crossing timeline and its live events will appear here.',

  'network.label': 'Connection status',
  'network.online': 'Online',
  'network.offline': 'Offline',

  'pwa.offlineReady': 'The app is ready to work offline.',
  'pwa.updateAvailable': 'A new version is available.',
  'pwa.reload': 'Update',
  'pwa.dismiss': 'Dismiss',

  'theme.switchToLight': 'Switch to light mode',
  'theme.switchToDark': 'Switch to dark mode',
  'theme.locked': 'Tunnel mode: the theme is locked while the train is in the tunnel',

  'language.switch': 'Passer en français',

  'common.comingSoon': 'Coming soon',
  'common.backHome': 'Back to home',
  'common.loading': 'Loading…',

  'notFound.title': 'Page not found',
  'notFound.description': 'This stop is not on the route. Head back to the start of your journey.',

  'error.title': 'Something went wrong',
  'error.description': 'This part of the app ran into a problem. Reload the page to try again.',
  'error.reload': 'Reload',

  'footer.challenge': "La Nuit de l'Info 2026 — Getlink challenge",
} as const satisfies Record<string, string>;

export type TranslationKey = keyof typeof en;

export type TranslationDictionary = Record<TranslationKey, string>;
