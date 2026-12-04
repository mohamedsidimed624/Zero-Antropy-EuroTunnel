> **Document historique** : il décrit l'ancienne version autonome. Version intégrée : [ui-traversal-team.md](ui-traversal-team.md).

# Mission sous la Manche — interface + jeu

Ce dossier réunit l'interface de la traversée et le jeu **Shuttle Rush**.
Quand le train entre dans le tunnel, les activités s'affichent automatiquement ;
« Shuttle Rush » (Jeu 1) se lance dans l'interface.

## Lancer

```bash
npm install
npm run dev
```

Puis ouvrir l'adresse affichée (souvent http://localhost:5173) et cliquer sur « Lancer la traversée ».

## Où est quoi

| Chemin | Contenu |
|---|---|
| `src/features`, `src/components`, `src/hooks`, `src/styles` | L'interface de la traversée (inchangée) |
| `public/games/shuttle-rush/index.html` | Le jeu Shuttle Rush, **non modifié** |
| `src/games/GameFrame.tsx` | Affiche un jeu HTML dans l'interface (cadre + plein écran) |
| `src/games/activities.tsx` | Les 3 activités du tunnel : Shuttle Rush, puis Jeu 2 et Quiz (emplacements réservés) |
| `src/App.tsx` | Branche l'interface et les activités |
| `docs/ui-traversal.md` | Documentation de l'interface et des événements |

## Ajouter Jeu 2 ou le quiz

1. Mettre le jeu dans `public/games/<nom>/index.html`.
2. Dans `src/games/activities.tsx`, remplacer l'emplacement par
   `content: <GameFrame src={`${import.meta.env.BASE_URL}games/<nom>/index.html`} title="..." />`.

## Hors ligne

Le jeu et l'interface ne font aucune requête réseau. Pour ouvrir l'application sans connexion,
le Service Worker de la PWA doit mettre en cache `games/shuttle-rush/index.html` comme les autres fichiers.
