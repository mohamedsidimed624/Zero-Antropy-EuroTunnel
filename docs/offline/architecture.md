# Offline & Architecture module

Owner: Developer 1. Code: `src/features/offline/`, `src/services/`, `src/hooks/`, `src/types/`, and
the PWA part of `vite.config.ts`. Other features import only from `@/features/offline`.

## Layers

```text
browser APIs ──► services (no React) ──► hooks ──► components ──► public API (index.ts)
```

Only the service layer touches browser connectivity APIs, so there is one place to change and
one place to test.

## Responsibilities

| Module | Does |
| ------ | ---- |
| `features/offline/services/networkStatus.ts` | Reads and watches `navigator.onLine` |
| `features/offline/hooks/useNetworkStatus.ts` | `{ isOnline }`, read-only |
| `features/offline/components/NetworkStatus*.tsx`, `NetworkStatusPage.tsx` | Header pill, detail panel, `/network-status` |
| `features/offline/components/PwaStatusToast.tsx` | Registers the service worker; "ready" and "new version" messages |
| `features/offline/services/serviceWorkerUpdates.ts` | When to look for a new version, how to activate it |
| `services/storage.ts` | Safe, validated access to `localStorage` |
| `hooks/usePersistentState.ts` | `useState` that survives reloads |
| `vite.config.ts` | Manifest, precache, runtime caching, size limits |

Run and build: [README](../../README.md#4-running-the-application). Test offline and updates:
[testing.md](testing.md).

## Milestones

| # | Deliverable | State |
| - | ----------- | ----- |
| M1 | Network status manager | Done, see [network-status.md](network-status.md) |
| M2 | PWA and service worker | Done, see [pwa.md](pwa.md). Installation on a real device still to try |
| M3 | Resource caching | Done, see [cache-strategy.md](cache-strategy.md). Tested with temporary files: no game asset exists yet |
| M4 | Local data storage | Done: `localStorage` is enough, no IndexedDB (below) |
| M5 | Resilience testing | Done for what exists, see [final-validation.md](final-validation.md) |
| M6 | Integration and documentation | Offline branch ready. Events and game not delivered, so nothing integrated yet |

## Decisions

- **No context provider for network status.** `useSyncExternalStore` reads the browser state
  directly, so every caller is consistent without app-wide wiring.
- **No server reachability check.** There is no backend to check; see the limitations in
  [network-status.md](network-status.md).
- **No IndexedDB.** See below.
- **No new runtime dependency** for the offline work. Test tools are dev-only.

## Local data storage

### What has to survive a reload

| Data | Persisted? | Where |
| ---- | ---------- | ----- |
| Theme | yes | `localStorage`, `getlink:theme` |
| Language | yes | `localStorage`, `getlink:language` |
| App files and game assets | yes | Cache Storage (service worker) |
| Network status | no, read live | |
| Crossing or event state | nothing exists yet | to decide with Developer 2 |
| Game score, progress, answers | nothing exists yet | Developer 3, see below |
| Personal data | none collected | |

Persistence is needed because passengers reload or reopen the app in the tunnel and expect to find
their language and theme again.

`localStorage` is enough: the data is a few short values. IndexedDB would add asynchronous loading
and a database schema to maintain with nothing to put in it. Reconsider it for data that is large
(hundreds of kilobytes), binary, queried, or growing without limit.

### Behaviour

- Every read is validated by a type guard. A missing, corrupted or unexpected value falls back to
  the default and is **left in place** until the feature writes a new one.
- If storage is blocked or full, the app keeps working with the value in memory.
- Only explicit changes are written.
- A service worker update replaces cached files and does not touch `localStorage`.
- Tabs are not synchronised: the last write wins.

### Saving game progress (Developer 3)

Keys start with `getlink:`. Put a version number in anything structured:

```ts
import { usePersistentState } from '@/hooks/usePersistentState';

interface GameSave {
  version: 1;
  bestScore: number;
}

const isGameSave = (value: unknown): value is GameSave =>
  typeof value === 'object' &&
  value !== null &&
  'version' in value &&
  value.version === 1 &&
  'bestScore' in value &&
  typeof value.bestScore === 'number';

const emptySave = (): GameSave => ({ version: 1, bestScore: 0 });

export function useGameSave() {
  return usePersistentState('getlink:family-game:save', emptySave, isGameSave);
}
```

- Save when the progress changes, not when the player leaves: **Update** reloads the page.
- If the format changes later, accept the old version in the guard and convert it. Otherwise the
  next write replaces the old save.

## Integrating features

### Crossing events (Developer 2)

- Code goes in `src/features/events` and `src/features/traversal`, behind their `index.ts`.
- Theme: `useTheme().setTheme('dark')` from `@/contexts/theme`.
- Language: `useLanguage().setLanguage('en')` or `('fr')` from `@/features/language`.
- Both setters **save** the value, so an event replaces the passenger's own choice.
- Events must not pretend to cut the network. Entering the tunnel is a scenario step; the header
  shows the browser's real state.
- Shake: `src/styles/index.css` reduces every animation to almost nothing when the system asks for
  reduced motion. Check the demo computer's setting, and add a cue that does not move (a message).
- Images that must show offline go in `src/assets/`.
- Family break: render `<FamilyGame language={language} onExit={...} />` or navigate to
  `ROUTES.familyBreak`.

### Family game (Developer 3)

- Keep `FamilyGameProps` (`src/types/familyGame.ts`); the game reads no global state.
- Text and questions in `data/` are bundled, so they work offline with no extra step.
- Files in `public/games/` are precached: read [cache-strategy.md](cache-strategy.md) for formats,
  size limits and sounds.
- No network call is needed to play.

### Merging

`feature/offline` goes to `main` first through a pull request. Then each branch runs
`git fetch origin` and `git merge origin/main`.

Shared files this branch changed: `src/app/router.tsx` and `src/constants/routes.ts`
(`/network-status`), `vite.config.ts` (PWA, 404 rule for missing assets, tests), `package.json` and
`package-lock.json` (test scripts and tools), `.github/workflows/ci.yml` (test step), `README.md`.

If `package-lock.json` conflicts, resolve `package.json` first, then run `npm install`.

After merging, check: `npm test`, `npm run lint`, `npm run build`, then the
[offline checklist](../../tests/offline-checklist.md) with the real assets.
