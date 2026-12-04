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

  'home.hero.titleLead': 'The museum of',
  'home.hero.titleAccent': 'Humanity’s achievements',
  'home.hero.description': 'Board under the Channel and travel from 2006 to 2046: a museum of the future, imagined for the Getlink challenge and opening room by room.',
  'home.hero.explore': 'Explore the museum',
  'home.timeline.label': 'Time travel from 2006 to 2046',
  'home.timeline.past': 'Where it begins',
  'home.timeline.now': 'You are here',
  'home.timeline.future': 'The imagined future',
  'home.museum.eyebrow': 'The museum · 2006 – 2046',
  'home.museum.title': 'Explore Humanity’s achievements',
  'home.museum.description': 'Inventions, discoveries and innovations will be exhibited here to inspire today’s generations. The pieces below are layout examples, not historical facts.',
  'home.journey.title': 'Your journey starts here',
  'home.access.eyebrow': 'For everyone',
  'home.access.title': 'An experience open to all',
  'home.access.description': 'The museum is being prepared. Here is what you can already count on, and the spaces to come.',
  'home.access.bilingual': 'In French and English',
  'home.access.themes': 'Light and dark modes',
  'home.access.offline': 'Works offline',
  'home.footer.nav': 'Footer links',
  'museum.demoBadge': 'Demo example',
  'museum.viewRecord': 'View the record',
  'museum.recordSoon': 'Detailed record coming soon',
  'museum.category.mobility': 'Mobility',
  'museum.category.health': 'Health',
  'museum.category.energy': 'Energy',
  'museum.demo.mobility.title': 'A mobility innovation',
  'museum.demo.mobility.description': 'Sample text: the story of an invention that changes the way we travel will appear here.',
  'museum.demo.health.title': 'A health discovery',
  'museum.demo.health.description': 'Sample text: a discovery, its context and its impact.',
  'museum.demo.energy.title': 'An energy of tomorrow',
  'museum.demo.energy.description': 'Sample text: an achievement imagined for the future.',
  'museum.space.guidedTours.title': 'Guided tours',
  'museum.space.guidedTours.description': 'Routes that lead you from one discovery to the next.',
  'museum.space.thematicRooms.title': 'Thematic rooms',
  'museum.space.thematicRooms.description': 'One room per field of invention.',
  'museum.space.innovations.title': 'Unusual collections',
  'museum.space.innovations.description': 'Surprising finds and their detailed records.',
  'museum.space.exhibitions.title': 'Exhibitions',
  'museum.space.exhibitions.description': 'Permanent galleries and temporary exhibitions.',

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
