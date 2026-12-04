# Tunnel Maze

Mini-jeu familial du défi Getlink Eurotunnel, à afficher pendant la pause de la traversée.

## Jouer

Choisis un niveau débloqué et appuie sur **Commencer**. Utilise les flèches du clavier, les boutons de direction ou un geste sur le plateau. Le train s’arrête devant un mur ou au bord de la grille. Le premier déplacement éclairera aussi la case de départ. Chaque nouvelle case vaut 100 points. Une collision immédiate vaut zéro point et zéro mouvement.

Le chrono démarre au premier déplacement valide et s’arrête en pause ou à la victoire. Il se suspend aussi quand l’onglet est masqué. À 100 % de passages éclairés, le niveau suivant se débloque. Le bouton **Niveau suivant** permet de l’ouvrir. **Recommencer** réinitialise la partie en cours. Le meilleur score atteint et le nombre de niveaux débloqués sont conservés dans le navigateur.

## Intégration dans la traversée

Place le dossier dans `src/features/family-game/`. Le module utilise React et les utilitaires Tailwind déjà disponibles dans le projet hôte. Assure-toi que la configuration Tailwind inclut ce dossier dans les sources analysées. Le CSS importé par le composant gère les formes, les variables de couleur et les animations.

Monte ensuite le composant dans la vue de la pause en famille, au point d’intégration choisi par l’équipe.

```tsx
import { FamilyGame } from "./features/family-game/FamilyGame";

<FamilyGame
  language={language}
  theme={theme}
  onExit={() => setActiveView("crossing")}
/>;
```

- `language` accepte `"fr"` ou `"en"`. Le parent peut changer la langue pendant une partie.
- `theme` est facultatif et accepte `"light"` ou `"dark"`. Si tu le fournis, il a la priorité. En son absence, le jeu utilise les marqueurs `.dark`, `.light`, `data-theme` ou `data-mode` d’un ancêtre, puis la préférence système.
- `onExit` est requis. **Quitter** appelle ce callback. Le parent choisit la navigation ou ferme la vue du jeu.

Installe et lance le projet hôte avec ses commandes habituelles (par exemple `npm ci`, puis `npm run dev` dans un projet Vite avec npm). Pour tester le cache, construis et sers la version de production avec les commandes du projet, par exemple `npm run build` puis `npm run preview` si elles existent. Le chargement du jeu utilise les dépendances du projet hôte.

## Hors connexion

Les dix grilles, les textes et le dessin du train sont inclus dans le code. Le module utilise des polices système et `localStorage` à la clé `nuit-info.family-game.tunnel-maze.records.v1`.

Si le jeu est importé statiquement, le mécanisme Offline du projet doit garder en cache le shell HTML, les bundles JavaScript et leur CSS de production. Avec un import dynamique, ajoute aussi le chunk de la vue Jeu, son CSS et leurs dépendances. Les noms de fichiers générés sont visibles dans la sortie de build ou le manifeste Vite. La page d’entrée de la traversée doit être accessible hors connexion via le mécanisme du projet. Le service worker appartient au projet hôte.

Pour vérifier l’intégration, ouvre la version de production en ligne, attends la confirmation du cache du projet, coupe le réseau, recharge la traversée et ouvre **Pause en famille**. Joue un niveau, quitte, puis ouvre de nouveau le jeu pour vérifier le meilleur score et le déblocage.

## Fichiers et tests

- `FamilyGame.tsx` expose le composant et ses propriétés typées.
- `components/` contient la grille interactive et les commandes de direction.
- `data/` contient les dix grilles et les textes français et anglais.
- `hooks/` contient les mouvements, le score, le chrono et la sauvegarde locale.
- `types/` décrit les propriétés publiques et l’état du jeu.
- `family-game.css` dessine le train et les cases, et respecte `prefers-reduced-motion`.
- `tests/game.test.ts` couvre la logique et la résolution automatique des dix niveaux.

Le test de logique peut être exécuté avec `npx tsx --test src/features/family-game/tests/game.test.ts` depuis la racine du projet. Pour la compilation, utilise la commande TypeScript du projet hôte. Les solutions minimales des dix niveaux demandent 4, 5, 6, 8, 10, 12, 15, 18, 21 et 24 déplacements.
