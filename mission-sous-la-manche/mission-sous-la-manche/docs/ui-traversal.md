# UI & Traversée — Documentation d'intégration

Branche : `feature/ui-traversal` · Stack : React + TypeScript + Tailwind CSS

## 1. Mise en place (responsable intégration)

1. Importer la feuille de thèmes **une seule fois** (ex. `main.tsx`) :

   ```ts
   import './styles/traversal.css';
   ```

2. Afficher l'expérience complète dans `App.tsx` (à faire avec l'accord du responsable intégration) :

   ```tsx
   import { TraversalExperience } from './features/traversal';

   export default function App() {
     return <TraversalExperience activities={activites} />;
   }
   ```

   Props :
   | Prop | Rôle | Défaut |
   |---|---|---|
   | `defaultLanguage` | `'fr'` ou `'en'` | `'fr'` |
   | `activities` | Les 2 jeux et le quiz proposés dès l'entrée dans le tunnel (voir section 6 bis) | 3 emplacements réservés |
| `onActivitySelect` | Fonction appelée quand l'utilisateur choisit une activité | aucune |
   | `showControls` | Affiche le panneau de simulation | `true` |

Aucune modification de la config Tailwind ni des fichiers PWA n'est nécessaire.
Les couleurs passent par des variables CSS (`--tr-*`) utilisées dans les classes Tailwind (`bg-[var(--tr-surface)]`), ce qui marche avec Tailwind v3 et v4.

## 2. Les événements

| Événement | Effet visuel |
|---|---|
| `departure` | Départ du terminal de Coquelles |
| `turbulence` | Remous : tout le tableau de bord tremble |
| `enterTunnel` | Le train atteint le portail français : **mode tunnel** + **choix des activités** (2 jeux, 1 quiz) |
| `familyBreak` | Mi-parcours sous la mer (étape de la timeline) |
| `exitTunnel` | Le train sort côté anglais : lueur douce + retour au **thème jour** |
| `ukCheck` | Contrôle britannique : interface en **anglais**, puis trajet retour |
| `frenchReturn` | Retour au terminal français : interface en **français** |
| `reset` | Remet la traversée à zéro |

**Le thème dépend de la position du train, pas seulement des événements.** Tant que le train est entre les deux portails (`TUNNEL_START` et `TUNNEL_END` dans `stages.ts`), l'écran reste sombre et le bouton soleil/lune est verrouillé. C'est aussi vrai pendant le trajet retour.

Les noms sont définis dans `src/features/events/types.ts` : c'est la source de vérité pour toute l'équipe.

## 3. Déclencher un événement depuis une autre partie du projet

### a) Depuis du code TypeScript (n'importe où, même hors React)

```ts
import { emitTraversalEvent } from '@/features/events'; // ou chemin relatif

emitTraversalEvent('enterTunnel');
emitTraversalEvent('turbulence', { payload: { intensity: 2 }, source: 'capteurs' });
```

### b) Sans rien importer (CustomEvent du navigateur)

```ts
window.dispatchEvent(
  new CustomEvent('traversal:event', {
    detail: { type: 'ukCheck', timestamp: Date.now(), source: 'autre-module' },
  }),
);
```

### c) Depuis le Service Worker

L'interface écoute déjà les messages du Service Worker (rien à changer côté UI). Dans le SW :

```ts
const clients = await self.clients.matchAll();
clients.forEach((client) =>
  client.postMessage({ channel: 'traversal', type: 'enterTunnel' }),
);
```

### d) Depuis la console (démo devant le jury)

```js
traversal.emit('turbulence');
traversal.emit('enterTunnel');
```

## 4. Écouter un événement dans un composant

```tsx
import { useTraversalEvent } from '@/hooks/useTraversalEvent';

useTraversalEvent('familyBreak', () => {
  // ex. démarrer le mini-jeu
});
useTraversalEvent(['enterTunnel', 'exitTunnel'], (event) => console.log(event.type));
```

Autres hooks :
- `useTraversal()` : étape actuelle, suivante, progression, statut, historique, `trigger()`, simulation.
- `useTheme()` : `theme` (`'day' | 'tunnel'`), `setTheme()`, `toggleTheme()`.
- `useLanguage()` : `language`, `setLanguage()`, `t('clé')`.
- `useLiveJourney()` : position du train en direct, km, vitesse, profondeur, temps écoulé et restant.

## 5. Ajouter ou modifier un texte (FR/EN)

Tout est dans `src/features/language/translations.ts`.
Ajoute la clé dans `fr` : TypeScript signale une erreur tant que la traduction `en` manque.

```tsx
const { t } = useLanguage();
<p>{t('status.title')}</p>
<p>{t('map.aria', { stage: 'Départ' })}</p>   // variables entre {accolades}
```

## 6. Simulation en temps réel

Le train avance en continu : sa position est recalculée à chaque image (environ 60 fois par seconde). Chaque événement se déclenche au moment où le train atteint son point sur le trajet.

- Vitesses : **Temps réel** (le voyage dure environ 77 min, comme un vrai aller-retour), **×30** et **×120** (environ 40 s, pour la démo).
- Le panneau « En direct » affiche le temps de trajet, la position en km, la vitesse (140 km/h dans le tunnel), la profondeur sous la mer (jusqu'à 75 m) et le temps restant.
- Un événement envoyé par une autre partie du projet pendant la simulation place le train à ce point, et la simulation continue de là.
- Pour changer les positions ou les durées, modifie uniquement `STAGES` dans `stages.ts` (`mapPosition` et `legSeconds`, en secondes réelles).

## 6 bis. Jeux et quiz proposés dans le tunnel

Dès que le train entre dans le tunnel, un panneau propose 3 activités : 2 jeux et 1 quiz. L'utilisateur choisit, et l'activité s'affiche à la place du choix. Il peut « Changer d'activité », « Fermer » ou répondre « Plus tard » (un bouton « Voir les activités » reste alors disponible). À la sortie du tunnel, le panneau disparaît ; il est reproposé au passage suivant (trajet retour).

Pour brancher les vrais jeux et le quiz, passe-les dans `activities` :

```tsx
import { TraversalExperience, type TunnelActivity } from './features/traversal';
import { Jeu1 } from './features/game1';
import { Jeu2 } from './features/game2';
import { Quiz } from './features/quiz';

const activites: TunnelActivity[] = [
  { id: 'jeu-1', kind: 'game', title: { fr: 'Jeu 1', en: 'Game 1' }, description: { fr: '…', en: '…' }, content: <Jeu1 /> },
  { id: 'jeu-2', kind: 'game', title: { fr: 'Jeu 2', en: 'Game 2' }, description: { fr: '…', en: '…' }, content: <Jeu2 /> },
  { id: 'quiz',  kind: 'quiz', title: { fr: 'Quiz',  en: 'Quiz' },   description: { fr: '…', en: '…' }, content: <Quiz /> },
];

<TraversalExperience activities={activites} onActivitySelect={(a) => console.log('choisi :', a.id)} />
```

- `kind` choisit l'icône et le bouton (« Jouer » ou « Commencer le quiz »).
- `title` et `description` acceptent un texte unique ou `{ fr, en }`.
- Sans `content`, un emplacement réservé s'affiche.
- La logique des jeux et du quiz reste dans leurs propres dossiers : ce composant ne fait que les proposer et les afficher.

## 7. Composants réutilisables

| Dossier | Composants |
|---|---|
| `components/ui` | `Button`, `Card`, `Badge`, `ProgressBar`, `LanguageSwitcher`, `ThemeToggle`, icônes (`EventIcon`...) |
| `components/layout` | `AppShell`, `Header` |
| `features/traversal/components` | `CrossingMap`, `ActivityPicker`, `LivePanel`, `StatusPanel`, `StatusBadge`, `Timeline`, `EventLog`, `SimulationControls`, `EventToast`, `TunnelOverlay`, `TraversalDashboard` |

Chaque composant peut être utilisé seul tant qu'il est placé dans les providers
(`LanguageProvider` > `ThemeProvider` > `TraversalProvider`), que `TraversalExperience` met déjà en place.

## 8. Accessibilité

- Les animations sont coupées si le système demande « réduire les animations » (`prefers-reduced-motion`).
- Navigation clavier avec focus visible, `aria-live` sur les notifications et le journal, `aria-current` sur l'étape en cours.
- L'attribut `lang` de la page suit la langue choisie.

## 9. Hors périmètre (volontairement)

- Service Worker / configuration PWA : non modifiés (seul un écouteur de messages côté page).
- Jeux et quiz : non développés ici, ils s'affichent via `activities`.
- `App.tsx` : non modifié.
