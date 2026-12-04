/**
 * Dictionnaires FR / EN.
 * Pour ajouter un texte : ajoute la clé dans `fr`, TypeScript t'obligera
 * à l'ajouter aussi dans `en`.
 */
const fr = {
  'app.title': 'Mission sous la Manche',
  'app.subtitle': 'Traversée France ⇄ Royaume-Uni',

  'nav.dashboard': 'Tableau de bord',
  'nav.timeline': 'Timeline',
  'nav.controls': 'Simulation',
  'nav.menu': 'Navigation principale',

  'theme.day': 'Mode jour',
  'theme.tunnel': 'Mode tunnel',
  'theme.toggle': 'Changer de thème',
  'language.label': 'Langue',

  'map.france': 'France',
  'map.uk': 'Royaume-Uni',
  'map.coquelles': 'Coquelles',
  'map.folkestone': 'Folkestone',
  'map.channel': 'La Manche',
  'map.tunnel': 'Tunnel sous la Manche',
  'map.aria': 'Carte de la traversée, position actuelle : {stage}',

  'status.title': 'État du voyage',
  'status.current': 'Étape actuelle',
  'status.next': 'Prochaine étape',
  'status.progress': 'Progression',
  'status.theme': 'Ambiance',
  'status.language': 'Langue',
  'status.none': 'Aucune',
  'status.idle': 'En attente du départ',
  'status.moving': 'En route',
  'status.inTunnel': 'Dans le tunnel',
  'status.paused': 'Pause en cours',
  'status.control': 'Contrôle en cours',
  'status.done': 'Traversée terminée',

  'timeline.title': 'Timeline de la traversée',
  'timeline.past': 'Passé',
  'timeline.current': 'En cours',
  'timeline.upcoming': 'À venir',
  'timeline.history': 'Journal des événements',
  'timeline.emptyHistory': 'Aucun événement pour le moment.',
  'timeline.trigger': 'Déclencher',

  'controls.title': 'Simulation',
  'controls.start': 'Lancer la traversée',
  'controls.stop': 'Pause',
  'controls.reset': 'Réinitialiser',
  'controls.speed': 'Vitesse',
  'controls.manual': 'Déclenchement manuel',
  'controls.running': 'Simulation en cours…',
  'controls.autoLanguage': 'Langue automatique (contrôle UK → anglais)',

  'break.title': 'Pause familiale',
  'break.text': 'Profitez de la pause : le mini-jeu de la famille s’affiche ici.',
  'break.resume': 'Reprendre la traversée',

  'event.departure.title': 'Départ',
  'event.departure.desc': 'Embarquement au terminal de Coquelles.',
  'event.turbulence.title': 'Remous',
  'event.turbulence.desc': 'Quelques secousses, restez assis.',
  'event.enterTunnel.title': 'Entrée dans le tunnel',
  'event.enterTunnel.desc': 'Passage sous la Manche, mode tunnel activé.',
  'event.familyBreak.title': 'Pause familiale',
  'event.familyBreak.desc': 'Mi-parcours sous la mer : moment de détente en famille.',
  'event.exitTunnel.title': 'Sortie du tunnel',
  'event.exitTunnel.desc': 'Retour à la lumière du jour.',
  'event.ukCheck.title': 'Contrôle britannique',
  'event.ukCheck.desc': 'Arrivée à Folkestone, passage au contrôle.',
  'event.frenchReturn.title': 'Retour français',
  'event.frenchReturn.desc': 'Retour au terminal de Coquelles après le trajet retour.',
  'event.reset.title': 'Traversée réinitialisée',
  'event.reset.desc': 'Prêt pour un nouveau départ.',

  'live.title': 'En direct',
  'live.on': 'Le train roule',
  'live.paused': 'En pause',
  'live.waiting': 'En attente du départ',
  'live.elapsed': 'Temps de trajet',
  'live.position': 'Position',
  'live.positionValue': 'km {km} / {total}',
  'live.speed': 'Vitesse',
  'live.depth': 'Profondeur',
  'live.depthValue': '{m} m sous la mer',
  'live.surface': 'En surface',
  'live.eta': 'Fin du trajet dans',

  'controls.realtime': 'Temps réel',
  'controls.speedHint': 'Temps réel : le voyage dure {min} min, comme un vrai aller-retour.',
  'theme.locked': 'Mode tunnel verrouillé tant que le train est dans le tunnel',

  'activities.title': 'Activités sous la Manche',
  'activities.prompt': 'Le train vient d’entrer dans le tunnel. Choisissez une activité pour la traversée :',
  'activities.play': 'Jouer',
  'activities.startQuiz': 'Commencer le quiz',
  'activities.change': 'Changer d’activité',
  'activities.close': 'Fermer',
  'activities.later': 'Plus tard',
  'activities.reopen': 'Voir les activités',
  'activities.placeholder': 'Le contenu de « {name} » s’affichera ici.',

};

export type TranslationKey = keyof typeof fr;
export type Language = 'fr' | 'en';
export const LANGUAGES: readonly Language[] = ['fr', 'en'];

const en: Record<TranslationKey, string> = {
  'app.title': 'Mission under the Channel',
  'app.subtitle': 'France ⇄ United Kingdom crossing',

  'nav.dashboard': 'Dashboard',
  'nav.timeline': 'Timeline',
  'nav.controls': 'Simulation',
  'nav.menu': 'Main navigation',

  'theme.day': 'Day mode',
  'theme.tunnel': 'Tunnel mode',
  'theme.toggle': 'Toggle theme',
  'language.label': 'Language',

  'map.france': 'France',
  'map.uk': 'United Kingdom',
  'map.coquelles': 'Coquelles',
  'map.folkestone': 'Folkestone',
  'map.channel': 'English Channel',
  'map.tunnel': 'Channel Tunnel',
  'map.aria': 'Crossing map, current position: {stage}',

  'status.title': 'Journey status',
  'status.current': 'Current stage',
  'status.next': 'Next stage',
  'status.progress': 'Progress',
  'status.theme': 'Ambience',
  'status.language': 'Language',
  'status.none': 'None',
  'status.idle': 'Waiting for departure',
  'status.moving': 'On the move',
  'status.inTunnel': 'In the tunnel',
  'status.paused': 'Break in progress',
  'status.control': 'Border check in progress',
  'status.done': 'Crossing complete',

  'timeline.title': 'Crossing timeline',
  'timeline.past': 'Past',
  'timeline.current': 'Now',
  'timeline.upcoming': 'Upcoming',
  'timeline.history': 'Event log',
  'timeline.emptyHistory': 'No events yet.',
  'timeline.trigger': 'Trigger',

  'controls.title': 'Simulation',
  'controls.start': 'Start the crossing',
  'controls.stop': 'Pause',
  'controls.reset': 'Reset',
  'controls.speed': 'Speed',
  'controls.manual': 'Manual triggers',
  'controls.running': 'Simulation running…',
  'controls.autoLanguage': 'Automatic language (UK check → English)',

  'break.title': 'Family break',
  'break.text': 'Enjoy the break: the family mini-game appears here.',
  'break.resume': 'Resume the crossing',

  'event.departure.title': 'Departure',
  'event.departure.desc': 'Boarding at the Coquelles terminal.',
  'event.turbulence.title': 'Turbulence',
  'event.turbulence.desc': 'A few bumps, please stay seated.',
  'event.enterTunnel.title': 'Entering the tunnel',
  'event.enterTunnel.desc': 'Passing under the Channel, tunnel mode on.',
  'event.familyBreak.title': 'Family break',
  'event.familyBreak.desc': 'Halfway under the sea: family break time.',
  'event.exitTunnel.title': 'Leaving the tunnel',
  'event.exitTunnel.desc': 'Back to daylight.',
  'event.ukCheck.title': 'UK border check',
  'event.ukCheck.desc': 'Arriving in Folkestone, border control.',
  'event.frenchReturn.title': 'French return',
  'event.frenchReturn.desc': 'Back at the Coquelles terminal after the return trip.',
  'event.reset.title': 'Crossing reset',
  'event.reset.desc': 'Ready for a new departure.',

  'live.title': 'Live',
  'live.on': 'Train moving',
  'live.paused': 'Paused',
  'live.waiting': 'Waiting for departure',
  'live.elapsed': 'Journey time',
  'live.position': 'Position',
  'live.positionValue': 'km {km} / {total}',
  'live.speed': 'Speed',
  'live.depth': 'Depth',
  'live.depthValue': '{m} m below sea level',
  'live.surface': 'At surface',
  'live.eta': 'Journey ends in',

  'controls.realtime': 'Real time',
  'controls.speedHint': 'Real time: the journey lasts {min} min, like a real round trip.',
  'theme.locked': 'Tunnel mode locked while the train is in the tunnel',

  'activities.title': 'Activities under the Channel',
  'activities.prompt': 'The train has just entered the tunnel. Choose an activity for the crossing:',
  'activities.play': 'Play',
  'activities.startQuiz': 'Start the quiz',
  'activities.change': 'Change activity',
  'activities.close': 'Close',
  'activities.later': 'Later',
  'activities.reopen': 'Show activities',
  'activities.placeholder': 'The content of “{name}” will appear here.',

};

export const translations: Record<Language, Record<TranslationKey, string>> = { fr, en };

export function translate(
  language: Language,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  const text = translations[language][key] ?? translations.fr[key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
