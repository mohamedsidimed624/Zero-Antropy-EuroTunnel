> **Document historique** : description de la branche avant intégration. Version intégrée : [ui-traversal-team.md](ui-traversal-team.md).

## feat: interface de traversée (UI/UX)

### Contenu
- Tableau de bord responsive : carte animée France → tunnel → Royaume-Uni, état du voyage, progression
- Mode tunnel (thème sombre) activé par `enterTunnel`, retour au thème jour par `exitTunnel`
- Système bilingue FR/EN réutilisable (`useLanguage`, `t()`), bascule auto sur `ukCheck` / `frenchReturn`
- Animations : tremblement (remous), balayage tunnel, fondu de langue, notifications
- Timeline interactive (passé / en cours / à venir) + journal des événements
- Simulation de la traversée (×1, ×2, ×4) et déclenchement manuel
- Bus d'événements `emitTraversalEvent()` + pont Service Worker (`postMessage`)

### Pour tester
1. Ajouter `import './styles/traversal.css'` et `<TraversalExperience />` (voir `docs/ui-traversal.md`)
2. Cliquer « Lancer la traversée », ou dans la console : `traversal.emit('enterTunnel')`

### Non modifié
`App.tsx`, fichiers PWA, Service Worker, mini-jeu.
