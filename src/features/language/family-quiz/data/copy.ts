import type { Category, Kind, Language, Mode, Surprise, Text } from "../types";
import { tx } from "../types";

export const categoryCopy: Record<Category, { title: Text; short: Text; icon: string; color: string }> = {
  france: { title: tx("Culture française", "French culture"), short: tx("France", "France"), icon: "tower", color: "#30c4be" },
  britain: { title: tx("Culture britannique", "British culture"), short: tx("R.-U.", "UK"), icon: "crown", color: "#785dd5" },
  tunnel: { title: tx("Tunnel sous la Manche", "Channel Tunnel"), short: tx("Tunnel", "Tunnel"), icon: "train", color: "#eaa84b" },
  geo: { title: tx("Géographie", "Geography"), short: tx("Géo", "Geo"), icon: "compass", color: "#417add" },
  science: { title: tx("Sciences et technologie", "Science and technology"), short: tx("Sciences", "Science"), icon: "spark", color: "#b86cb1" },
  ocean: { title: tx("Environnement et océans", "Environment and oceans"), short: tx("Océan", "Ocean"), icon: "wave", color: "#268aa2" },
  food: { title: tx("Gastronomie", "Food and cooking"), short: tx("Cuisine", "Food"), icon: "fork", color: "#c57046" },
  logic: { title: tx("Devinettes et logique", "Riddles and logic"), short: tx("Logique", "Logic"), icon: "link", color: "#668bdf" },
  words: { title: tx("Vocabulaire", "Vocabulary"), short: tx("Mots", "Words"), icon: "book", color: "#ca9b42" },
  curious: { title: tx("Culture générale insolite", "Curious facts"), short: tx("Insolite", "Curious"), icon: "bolt", color: "#558f6d" },
};

export const modes: Record<Mode, { title: Text; description: Text; icon: string }> = {
  solo: { title: tx("Solo", "Solo"), description: tx("Prends les commandes du train.", "Take the controls."), icon: "compass" },
  versus: { title: tx("Chacun son tour", "Take turns"), description: tx("Même train, scores individuels.", "One train, individual scores."), icon: "flag" },
  coop: { title: tx("En équipage", "Co-op crew"), description: tx("Un score partagé pour toute la famille.", "One shared score for the whole family."), icon: "link" },
};

export const difficultyLabels = [
  tx("Facile", "Easy"), tx("Moyen", "Medium"), tx("Difficile", "Hard"), tx("Expert", "Expert"),
];

export const challengeLabels: Record<Kind, Text> = {
  choice: tx("Quatre propositions", "Multiple choice"), binary: tx("Vrai ou faux", "True or false"),
  riddle: tx("Devinette", "Riddle"), match: tx("Association", "Matching"),
  order: tx("Dans le bon ordre", "Put in order"), flag: tx("Drapeau à reconnaître", "Name the flag"),
  monument: tx("Monument mystère", "Name the landmark"), memory: tx("Mémoire", "Memory"),
  logic: tx("Logique", "Logic"), mystery: tx("Mystère", "Mystery"),
};

export const eventCopy: Record<Surprise, { title: Text; description: Text; icon: string }> = {
  bonus: { title: tx("Question bonus", "Bonus question"), description: tx("Ta prochaine bonne réponse rapporte deux fois plus de points.", "Your next correct answer earns twice as many points."), icon: "spark" },
  lifebuoy: { title: tx("Bouée de secours", "Lifebuoy"), description: tx("Récupère une vie, jusqu’à trois gouttes.", "Recover one life, up to three drops."), icon: "drop" },
  mystery: { title: tx("Question mystère", "Mystery question"), description: tx("La catégorie reste secrète. Révèle les indices pour enquêter.", "The category stays secret. Reveal the clues to investigate."), icon: "lock" },
  lightning: { title: tx("Défi éclair", "Lightning round"), description: tx("Après ce message, tu auras 25 secondes pour répondre.", "After this message, you have 25 seconds to answer."), icon: "bolt" },
  family: { title: tx("Défi familial", "Family challenge"), description: tx("Prenez le temps de réfléchir à voix haute avant de choisir.", "Think aloud together before choosing."), icon: "link" },
  joker: { title: tx("Joker", "Wildcard"), description: tx("Deux mauvaises réponses disparaissent.", "Two wrong answers are removed."), icon: "check" },
  chest: { title: tx("Coffre surprise", "Surprise chest"), description: tx("Gagne 50 points et un trophée virtuel de collection.", "Earn 50 points and a virtual trophy for your collection."), icon: "chest" },
};

export const trophyCopy = {
  arrival: { title: tx("Folkestone", "Folkestone"), desc: tx("Termine une traversée.", "Complete a crossing."), icon: "flag" },
  streak: { title: tx("Plein régime", "Full steam"), desc: tx("Réussis trois réponses consécutives.", "Get three answers right in a row."), icon: "bolt" },
  crew: { title: tx("Équipage soudé", "All together"), desc: tx("Arrive en mode coopératif.", "Reach the destination in co-op mode."), icon: "link" },
  expert: { title: tx("Chef de bord", "Train master"), desc: tx("Arrive en difficulté expert.", "Arrive on expert difficulty."), icon: "crown" },
  perfect: { title: tx("Sans faute", "Perfect crossing"), desc: tx("Réponds juste à toutes les questions.", "Answer every question correctly."), icon: "check" },
  chest: { title: tx("Trésor du tunnel", "Tunnel treasure"), desc: tx("Ouvre un coffre surprise.", "Open a surprise chest."), icon: "chest" },
};

const strings = {
  subtitle: tx("Mission sous la Manche", "Mission under the Channel"),
  brandRoute: tx("Coquelles · Folkestone", "Coquelles · Folkestone"),
  main: tx("La Manche se joue en famille.", "A family adventure under the Channel."),
  intro: tx("Tourne la roue, relève des défis et fais avancer le train jusqu’à Folkestone.", "Spin the wheel, solve challenges and take the train all the way to Folkestone."),
  depart: tx("Nouvelle traversée", "New crossing"), resume: tx("Reprendre la partie", "Resume game"),
  exit: tx("Quitter", "Exit"), menu: tx("Retour au menu", "Back to menu"),
  scores: tx("Classement local", "Local leaderboard"), trophies: tx("Trophées", "Trophies"),
  local: tx("Plus de 200 défis, jouables hors connexion", "Over 200 challenges, playable offline"),
  fr: tx("France", "France"), gb: tx("Royaume-Uni", "United Kingdom"),
  setup: tx("Prépare ton départ", "Plan your departure"), mode: tx("Mode de jeu", "Game mode"),
  difficulty: tx("Difficulté au départ", "Starting difficulty"),
  ramp: tx("Les défis deviennent plus difficiles pendant la traversée.", "Challenges get harder as you travel."),
  length: tx("Nombre de questions", "Number of questions"), players: tx("Joueurs", "Players"),
  player: tx("Joueur", "Player"), alias: tx("Prénom ou pseudo", "Name or nickname"), avatar: tx("Avatar", "Avatar"),
  timer: tx("Chronomètre de réponse", "Answer timer"), sound: tx("Sons", "Sound"), motion: tx("Animations", "Animations"),
  start: tx("Embarquer", "Board the train"), restart: tx("Recommencer la traversée", "Restart the crossing"),
  spin: tx("Tourner la roue", "Spin the wheel"), spinning: tx("La roue tourne…", "The wheel is spinning…"),
  wheel: tx("Roue des catégories", "Category wheel"), chooseSpin: tx("Prêt pour le prochain défi ?", "Ready for the next challenge?"),
  mystery: tx("Catégorie secrète", "Secret category"), unknown: tx("Prochaine catégorie", "Next category"),
  round: tx("Défi", "Challenge"), turn: tx("Au tour de", "Up next"), score: tx("Score", "Score"), best: tx("Record local", "Local best"),
  lives: tx("Vies", "Lives"), hints: tx("Indices", "Hints"), combo: tx("Combo", "Streak"),
  progress: tx("Progression du train", "Train progress"), surprise: tx("Événement surprise", "Surprise event"),
  toQuestion: tx("Passer au défi", "Go to the challenge"),
  confirm: tx("Valider", "Submit"), continue: tx("Continuer la traversée", "Continue the crossing"),
  results: tx("Voir le résultat", "See results"), undo: tx("Annuler le dernier choix", "Undo last choice"),
  match: tx("Choisir la traduction", "Choose a translation"),
  memoryReady: tx("Je suis prêt", "I’m ready"), remember: tx("Observe bien l’ordre des signaux.", "Study the order of the signals."),
  again: tx("Recompose la séquence.", "Rebuild the sequence."),
  nextClue: tx("Révéler l’indice suivant", "Reveal next clue"),
  useHint: tx("Utiliser un indice", "Use a hint"), hintUsed: tx("Indice utilisé pour ce défi", "Hint used on this challenge"),
  hintChoice: tx("Une mauvaise proposition a été écartée si le joker ne l’avait pas déjà fait.", "One wrong option was removed if the wildcard hadn’t already done so."),
  hintFirst: tx("Le premier élément est", "The first item is"), hintFact: tx("Piste", "Hint"),
  correct: tx("Bien joué !", "Well done!"), wrong: tx("Pas tout à fait", "Not quite"), timeout: tx("Temps écoulé", "Time’s up"),
  answer: tx("Bonne réponse", "Correct answer"), yourAnswer: tx("Ta réponse", "Your answer"),
  arr: tx("Arrivée à Folkestone !", "Welcome to Folkestone!"),
  halt: tx("La traversée s’arrête ici", "The crossing stops here"),
  resultGood: tx("Ton équipage a guidé le train jusqu’à la sortie du tunnel.", "Your crew guided the train out of the tunnel."),
  resultStop: tx("Tes trois vies sont épuisées. Tu peux tenter une nouvelle traversée.", "You’re out of lives. Try another crossing."),
  correctCount: tx("Bonnes réponses", "Correct answers"), answerTime: tx("Temps de réponse", "Answer time"),
  crewScore: tx("Score d’équipage", "Crew score"), rankings: tx("Résultats des joueurs", "Player results"),
  medals: tx("Trophées gagnés", "Trophies earned"), empty: tx("Joue une traversée pour afficher ton premier score.", "Play a crossing to earn your first score."),
  unlock: tx("À débloquer", "Locked"), completed: tx("Obtenu", "Earned"),
  visual: tx("Illustration du défi", "Challenge illustration"), lightTime: tx("Temps restant", "Time remaining"),
  leave: tx("Mettre en pause et quitter", "Save and exit"),
  newConfirm: tx("Une partie est en cours. Démarrer cette traversée la remplacera.", "A game is in progress. Boarding will replace it."),
} as const;

export type Copy = { [Key in keyof typeof strings]: string };
export function copyFor(language: Language): Copy {
  return Object.fromEntries(Object.entries(strings).map(([key, value]) => [key, value[language]])) as Copy;
}
