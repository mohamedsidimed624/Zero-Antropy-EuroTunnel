# UI & Traversée — Documentation d'intégration

Branche : `feature/ui-traversal` · Stack : React + TypeScript + Tailwind CSS

## 1. Intégration dans l'application

L'interface est la page `/traversal` de l'application principale (`src/app/router.tsx`).
`TraversalPage` affiche `TraversalExperience`, qui monte `TraversalProvider` et le tableau de bord.

- **Langue et thème** : ceux de l'application (`useLanguage` et `useTheme`), pas de second
  fournisseur. Les textes de la traversée sont dans `features/traversal/data/translations.ts`.
- **Thème** : sombre dans le tunnel (le bouton du bandeau est alors verrouillé), clair en surface
  pendant le voyage.
- **Pause familiale** : le panneau s'ouvre à l'événement `familyBreak` et reste ouvert jusqu'à ce
  qu'on le ferme. Son contenu est passé par la propriété `familyBreak` de `TraversalExperience`.
- **Styles** : `features/traversal/traversal.css`, importé par `TraversalExperience`.

| Prop | Rôle | Défaut |
|---|---|---|
| `activities` | Jeux et quiz proposés dès l'entrée dans le tunnel (section 6 bis) | 3 emplacements réservés |
| `onActivitySelect` | Appelée quand l'utilisateur choisit une activité | aucune |
| `familyBreak` | `(close) => contenu` de la pause familiale | texte d'attente |
| `showControls` | Affiche le panneau de simulation | `true` |

La progression du voyage repart de zéro si l'on quitte la page.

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
import { emitTraversalEvent } from '@/features/events';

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
import { useTraversalEvent } from '@/features/events';

useTraversalEvent('familyBreak', () => {
  // ex. démarrer le mini-jeu
});
useTraversalEvent(['enterTunnel', 'exitTunnel'], (event) => console.log(event.type));
```

Autres hooks :
- `useTraversal()` (`@/features/traversal`) : étape actuelle, suivante, progression, `inTunnel`, `trigger()`, simulation.
- `useTheme()` (`@/contexts/theme`) : `theme` (`'light' | 'dark'`), `setTheme()`, `toggleTheme()`.
- `useLanguage()` (`@/features/language`) : `language`, `setLanguage()`.

## 5. Ajouter ou modifier un texte (FR/EN)

Les textes de la traversée sont dans `src/features/traversal/data/translations.ts`.
Ajoute la clé dans `fr` : TypeScript signale une erreur tant que la traduction `en` manque.

```tsx
const { t } = useTraversalText(); // interne à la feature traversal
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

Dès que le train entre dans le tunnel, un panneau propose 3 activités. La liste est dans
`features/traversal/games/tunnelActivities.tsx` : **Shuttle Rush** (`public/games/shuttle-rush/`),
puis deux emplacements réservés (Jeu 2 et Quiz). À la sortie du tunnel, le panneau disparaît ;
il est reproposé au passage suivant.

Pour ajouter un jeu autonome : le placer dans `public/games/<nom>/index.html` et ajouter une entrée
avec `content: <GameFrame src={...} title="..." />`.

## 7. Composants

Tout est dans `src/features/traversal/` : `components/` (tableau de bord), `ui/` (boutons, cartes,
icônes propres à la traversée), `hooks/`, `games/`. Ils doivent être placés sous
`TraversalProvider`, que `TraversalExperience` monte déjà.

## 8. Accessibilité

- Les animations sont coupées si le système demande « réduire les animations » (`prefers-reduced-motion`).
- Navigation clavier avec focus visible, `aria-live` sur les notifications et le journal, `aria-current` sur l'étape en cours.
- L'attribut `lang` de la page suit la langue choisie.

## 9. Hors ligne

La page, ses styles et `public/games/` sont mis en cache à la première visite
(voir [offline/cache-strategy.md](offline/cache-strategy.md)). L'indicateur réseau du bandeau
reflète le navigateur : les événements du scénario ne le modifient jamais.
