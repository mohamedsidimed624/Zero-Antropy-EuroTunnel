# Channel Quest — Mission sous la Manche

Quiz familial local en React, TypeScript et Tailwind CSS. Le train relie Coquelles à Folkestone. Chaque réponse correcte le fait avancer. L’équipage dispose de trois vies et de trois indices partagés. Il arrive à destination après le dernier défi s’il lui reste au moins une vie.

## Intégration

Copie uniquement le dossier `src/features/family-quiz/` dans le projet de l’équipe. Assure-toi que Tailwind analyse ce dossier. Avec Tailwind 3, ajoute au besoin le dossier à l’option `content`. Avec Tailwind 4, il est généralement détecté automatiquement. Le CSS propre au jeu est importé par `FamilyQuiz.tsx`.

Monte le composant dans la vue de jeu choisie avec l’équipe.

```tsx
import { FamilyQuiz } from "./features/family-quiz/FamilyQuiz";

<FamilyQuiz
  language="fr"
  theme="dark"
  onExit={returnToMenu}
/>
```

- `language` reçoit `"fr"` ou `"en"` depuis le parent. La langue peut changer en pleine partie.
- `theme` reçoit `"dark"` ou `"light"`. Le thème par défaut est sombre.
- `onExit` est appelé par **Quitter** ou **Mettre en pause et quitter**. Le parent gère la navigation.
- Les réglages de son et d’animation sont enregistrés. Une préférence système de réduction des animations a la priorité.

Le ZIP inclut un lanceur Vite à la racine pour explorer le module. **Jeu des flèches** et **Channel Quest** peuvent être proposés côte à côte depuis le menu du site.

## Formats et score

Les parties durent 10, 20 ou 30 questions. La roue révèle le prochain défi d’un parcours tiré par Fisher–Yates. Le parcours alterne les catégories, favorise la diversité des formats, augmente le niveau cible et évite les répétitions. Un événement peut imposer un format lié à son effet. Pour le format mémoire, touche **Je suis prêt** quand tu as mémorisé la suite. Pour l’ordre, choisis les éléments dans l’ordre attendu. Pour l’association, sélectionne une traduction par ligne.

Une bonne réponse donne 100 points, plus 25 par niveau de difficulté et jusqu’à 80 points de combo. Le bonus double ce total. Un coffre vaut 50 points virtuels. Le chrono de réponse est facultatif. Le défi éclair applique sa propre limite, annoncée avant le défi. Un indice retire une mauvaise option de QCM quand il en reste assez ou révèle une piste utile. Les indices de l’énigme mystère se révèlent progressivement sur son propre écran.

En mode **Chacun son tour**, deux à quatre joueurs partagent le train et les vies, avec des scores individuels. En mode **En équipage**, ils se relaient et la somme forme le score partagé. Le classement local conserve jusqu’à 12 résultats et la collection contient six trophées virtuels.

## Sauvegarde et fonctionnement hors connexion

Le jeu utilise des SVG intégrés, des polices système et des données compilées dans la page. Aucune API ni ressource distante n’est nécessaire en cours de jeu. La clé `nuit-info.family-quiz.channel-quest.v1` conserve l’itinéraire, l’état du défi et le résultat soumis, les réglages, les scores et les trophées. Un choix non validé peut être saisi de nouveau à la reprise.

Le mécanisme hors connexion du projet hôte doit conserver le document d’entrée de la traversée et tous les fichiers JS et CSS de son build, y compris les chunks du quiz et leurs dépendances lorsque le composant est chargé à la demande. Utilise les sorties Vite ou son manifeste pour retrouver les noms générés. Pour valider le cache hôte, ouvre la traversée en ligne, attends la mise en cache, passe hors connexion, recharge la traversée, ouvre Channel Quest et vérifie la reprise.

## Organisation

- `FamilyQuiz.tsx` présente l’accueil, le trajet, les événements, les résultats et les listes locales.
- `components/` contient la roue, les interactions par format, la préparation et les SVG.
- `data/` contient les 230 défis, les textes et les [références éditoriales](data/SOURCES.md).
- `hooks/` contient l’algorithme du jeu, la sauvegarde et les sons générés localement.
- `types/` contient les contrats TypeScript.
- `family-quiz.css` définit la disposition, les thèmes et les animations.
- `tests/` garde les tests de logique livrés avec le module.

Depuis le dossier de l’archive : `npm test`, `npm run typecheck`, `npm run build`. La procédure Chromium et le lancement sous Windows se trouvent dans le README à la racine.
