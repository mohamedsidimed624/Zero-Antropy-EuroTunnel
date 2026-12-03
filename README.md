# GETLINK — CROSSING EXPERIENCE

> Your journey continues, even offline.

A Progressive Web App (PWA) that accompanies passengers during a Channel Tunnel crossing between
Folkestone and Calais. It keeps working without a connection: inside the tunnel the network
disappears, but the app does not.

This repository is the **foundation** shared by a team of three developers. It provides the app
shell, routing, theming, translations, the PWA/offline infrastructure and the shared contracts.
The crossing events and the family game are placeholders that each developer builds on their own
branch.

---

## Table of contents

1. [Challenge context](#1-challenge-context)
2. [Technology stack](#2-technology-stack)
3. [Installation](#3-installation)
4. [Running the application](#4-running-the-application)
5. [Production build](#5-production-build)
6. [Project architecture](#6-project-architecture)
7. [Developer responsibilities and ownership](#7-developer-responsibilities-and-ownership)
8. [Shared development contracts](#8-shared-development-contracts)
9. [Git branching strategy](#9-git-branching-strategy)
10. [Commit conventions](#10-commit-conventions)
11. [Pull request workflow](#11-pull-request-workflow)
12. [PWA and offline behaviour](#12-pwa-and-offline-behaviour)
13. [Current status and remaining work](#13-current-status-and-remaining-work)

---

## 1. Challenge context

**La Nuit de l'Info 2026 — Getlink challenge.** Getlink operates the Channel Tunnel. During the
crossing, passengers lose connectivity. The challenge is to design a travel companion that:

- works **offline** for the whole crossing;
- follows the **crossing step by step** (timeline and live events: turbulence, entering the tunnel,
  UK border control, return to France, family break);
- is **bilingual** (French / English) and comfortable to use (dark mode, responsive);
- offers an **offline family mini-game** for the break.

## 2. Technology stack

| Concern         | Choice                                                      |
| --------------- | ----------------------------------------------------------- |
| UI              | React 19 (`react`, `react-dom` 19.3)                        |
| Build tool      | Vite 8                                                      |
| Language        | TypeScript 6.0, strict mode                                 |
| Styling         | Tailwind CSS v4 (`@tailwindcss/vite`)                       |
| Routing         | React Router 8 (`react-router`, data router, lazy routes)   |
| Icons           | Lucide React                                                |
| PWA             | `vite-plugin-pwa` 2 (Workbox `generateSW`) + `workbox-window` |
| Icon generation | `@vite-pwa/assets-generator` (dev only)                     |
| Code quality    | ESLint 10 + `typescript-eslint` (type-aware) + React Hooks / React Refresh plugins |
| Tests           | Vitest, Testing Library, jsdom                              |
| CI              | GitHub Actions: lint + tests + type-check + build on every PR |

> **Why TypeScript 6.0 and not 7?** `typescript-eslint` supports TypeScript up to 6.0.x. Stay on
> `~6.0.3` until `typescript-eslint` supports 7.

No other runtime dependency. Before adding one, ask in your PR why the platform or existing code
is not enough.

## 3. Installation

Requirements: **Node.js 20.19+ or 22.12+** (24 recommended, see `.nvmrc`) and npm.

```bash
git clone https://github.com/mohamedsidimed624/Zero-Antropy-EuroTunnel.git
cd Zero-Antropy-EuroTunnel
npm install
```

Recommended VS Code extensions are listed in `.vscode/extensions.json` (ESLint, Tailwind CSS
IntelliSense, EditorConfig).

## 4. Running the application

| Command                       | What it does                                                         |
| ----------------------------- | -------------------------------------------------------------------- |
| `npm run dev`                 | Dev server with hot reload on http://localhost:5173 (no service worker) |
| `npm run lint`                | ESLint on the whole project                                          |
| `npm run lint:fix`            | ESLint with automatic fixes                                          |
| `npm run typecheck`           | TypeScript check only (`tsc -b`)                                     |
| `npm test`                    | Unit tests (Vitest); `npm run test:watch` re-runs them on change      |
| `npm run build`               | Type-check + production build in `dist/` (generates the service worker) |
| `npm run preview`             | Serves `dist/` on http://localhost:4173, the way to test the PWA     |
| `npm run generate-pwa-assets` | Regenerates the PWA icons from `public/icons/logo.svg`               |

## 5. Production build

```bash
npm run build      # tsc -b && vite build -> dist/
npm run preview    # serve dist/ locally
```

`dist/` is a static site: deploy it on any static host (GitHub Pages, Netlify, Vercel…). The host
must serve `index.html` for unknown paths (SPA fallback) and use **HTTPS**: service workers only
run on HTTPS or on `localhost`.

## 6. Project architecture

```text
.
├── public/                  Static files copied as-is to dist/
│   ├── icons/               PWA icons (generated from logo.svg) — Dev 1
│   ├── images/              Large images, cached on first use — Dev 2
│   └── games/               Game assets, precached for offline use — Dev 3
├── src/
│   ├── app/                 Composition root (SHARED, coordinate changes)
│   │   ├── App.tsx          Providers + router
│   │   ├── router.tsx       Every route; feature pages are lazy-loaded
│   │   ├── providers/       AppProviders (theme, language)
│   │   └── pages/           Home, 404 and error pages
│   ├── components/
│   │   ├── ui/              Design-system primitives: Button, Badge, Card, cn()
│   │   ├── layout/          AppLayout, Header, MainNav, Footer
│   │   └── shared/          ActionCard, PlaceholderPanel, ThemeToggle, BrandMark, PageLoader
│   ├── features/            One folder per feature, each with a public index.ts
│   │   ├── offline/         Network status, PWA registration/update toast
│   │   ├── traversal/       Crossing timeline (placeholder)
│   │   ├── events/          The five crossing events (empty)
│   │   ├── language/        LanguageProvider, useLanguage, FR/EN dictionaries
│   │   └── family-game/     FamilyGame (placeholder) + route adapter
│   ├── hooks/               Generic hooks (usePersistentState)
│   ├── services/            Non-React services (storage)
│   ├── contexts/            App-wide contexts not tied to a feature (theme)
│   ├── types/               Shared contracts (see section 8)
│   ├── constants/           Routes, storage keys, brand title
│   ├── assets/              Images/fonts imported from code (bundled and hashed)
│   ├── styles/index.css     Tailwind entry, brand palette and theme tokens
│   └── main.tsx             Entry point
├── tests/                   Manual test plans (offline checklist); unit tests live next to the code
├── docs/offline/            Offline module documentation — Dev 1
├── scripts/                 Small tooling scripts (test launcher)
├── .github/                 PR template, issue templates, CI workflow
├── vite.config.ts           Vite + PWA configuration (SHARED)
├── pwa-assets.config.ts     Icon generation settings
├── eslint.config.js         Lint rules (SHARED)
└── tsconfig*.json           TypeScript project references (SHARED)
```

### Rules every developer follows

**Feature folders.** A feature contains whatever it needs, created when needed:

```text
features/family-game/
├── components/   UI pieces used only by this feature
├── hooks/        Feature hooks (e.g. useGameScore)
├── types/        Types used only inside the feature
├── data/         Static content (questions, texts)
├── services/     Logic and storage without React
├── FamilyGame.tsx
└── index.ts      PUBLIC API: the only file other code may import
```

**Imports**

- `@/` points to `src/`: `import { Button } from '@/components/ui'`.
- Between features, import **only the public API**: `@/features/language`, never
  `@/features/language/hooks/useLanguage`. ESLint reports deep imports as errors.
- Inside a feature, use relative imports (`./components/Board`).
- Type-only imports use `import type` (enforced by ESLint, auto-fixable).
- No file extensions in imports.

**Dependency direction** (no cycles):

```text
app  ──►  features  ──►  components/shared, components/layout  ──►  components/ui
  │           │                         │
  └───────────┴──────►  hooks, services, contexts, constants, types  ◄──┘
```

- `components/ui` stays feature-agnostic: it never imports from `features/`.
- A feature never imports from `app/`.

**Naming**

- Components: `PascalCase.tsx`, one exported component per file, named exports (no `export default`).
- Hooks: `useSomething.ts`. Other modules: `camelCase.ts`.
- Context objects and helpers live in a `.ts` file next to the provider `.tsx` file, so React
  Fast Refresh keeps working.

**Styling**

- Use the semantic colour tokens so both themes work automatically: `bg-canvas`, `bg-surface`,
  `bg-surface-raised`, `border-line`, `text-fg`, `text-fg-muted`, `bg-accent`, `text-on-accent`,
  `text-success`, `text-warning`, `text-danger`. Brand colours: `navy-700` to `navy-950`.
- Tokens are defined in `src/styles/index.css` (owned by Dev 2).

**Code quality**

- No `any` (ESLint error). Validate untrusted data (`localStorage`, JSON files) with type guards.
- No network or storage calls inside components: go through a hook or a service.
- Keep global state minimal: prefer local state, then a feature hook, then a context.
- Storage keys start with `getlink:` (`STORAGE_PREFIX` in `src/constants`), e.g.
  `getlink:family-game:best-score`.
- Errors: each page is wrapped by a router error boundary (`RouteErrorPage`), so a crash in one
  feature leaves the header and navigation usable.

### Adding a page

1. Export the page component from your feature's `index.ts`.
2. Add its path to `ROUTES` in `src/constants/routes.ts`.
3. Add a lazy route in `src/app/router.tsx`:
   ```ts
   { path: ROUTES.myPage, lazy: { Component: async () => (await import('@/features/my-feature')).MyPage } },
   ```
4. Mention the shared-file change in your PR's "Integration risks" section.

## 7. Developer responsibilities and ownership

| Developer | Branch | Owns | Responsibilities |
| --------- | ------ | ---- | ---------------- |
| **Dev 1 — Offline & Architecture** | `feature/offline` | `src/features/offline`, `src/services`, `src/types`, `src/hooks`, `public/icons`, `vite.config.ts` (PWA part), repo settings | PWA configuration, service worker, caching strategies, network status, IndexedDB, offline testing, repository management, reviews of shared files |
| **Dev 2 — UI/UX & Traversal** | `feature/ui-traversal` | `src/features/traversal`, `src/features/events`, `src/features/language`, `src/components`, `src/contexts`, `src/styles`, `src/app/pages`, `public/images` | Traversal interface, timeline, the five events and their animations, dark mode, FR/EN translations, reusable components |
| **Dev 3 — Mini-game & Integration** | `feature/family-game` | `src/features/family-game`, `public/games` | Offline bilingual quiz or train game, family break interface, score and local state, functional integration and end-to-end testing |

**Shared files** (no single owner: announce the change in your PR and get a review from the
other two): `src/app/App.tsx`, `src/app/router.tsx`, `src/app/providers/*`, `src/main.tsx`,
`src/constants/*`, `vite.config.ts`, `package.json` / `package-lock.json`, `eslint.config.js`,
`tsconfig*.json`, `index.html`.

To change a file you do not own: ask its owner first, or open a small separate PR for it.

## 8. Shared development contracts

The contracts live in `src/types/` and are imported with `import type { … } from '@/types'`.
The **owner** decides changes; any change goes through a PR reviewed by the consumers.

| Contract | File | Owner | Produced by | Consumed by |
| -------- | ---- | ----- | ----------- | ----------- |
| `NetworkStatus` | `types/network.ts` | Dev 1 | `useNetworkStatus()` from `@/features/offline` | Dev 2 (banners, timeline), Dev 3 (game) |
| `Language` | `types/language.ts` | Dev 2 | `useLanguage()` from `@/features/language` | Everyone |
| `Theme` | `types/theme.ts` | Dev 2 | `useTheme()` from `@/contexts/theme` | Everyone |
| `TraversalEventType` | `types/traversal.ts` | Dev 2 | traversal feature | Dev 3 (`familyBreak` hand-off), Dev 1 (precaching event assets) |
| `FamilyGameProps` | `types/familyGame.ts` | Dev 3 | `FamilyGame` from `@/features/family-game` | Dev 2 (embeds the game in the `familyBreak` event), router |

```ts
// Network status — Dev 1
interface NetworkStatus {
  isOnline: boolean; // from navigator.onLine: false = offline for sure, true = interface up
}

// Language — Dev 2
type Language = 'fr' | 'en';

// Theme — Dev 2
type Theme = 'light' | 'dark';

// Traversal event — Dev 2
type TraversalEventType = 'turbulence' | 'enterTunnel' | 'ukControl' | 'returnFrance' | 'familyBreak';

// Game props — Dev 3
interface FamilyGameProps {
  language: Language;
  onExit: () => void;
}
```

### How to consume them

```tsx
import { useNetworkStatus } from '@/features/offline';
import { useLanguage } from '@/features/language';
import { useTheme } from '@/contexts/theme';
import { FamilyGame } from '@/features/family-game';

function Example() {
  const { isOnline } = useNetworkStatus();      // re-renders when connectivity changes
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <p>{isOnline ? t('network.online') : t('network.offline')}</p>
      <FamilyGame language={language} onExit={() => { /* close the overlay */ }} />
    </>
  );
}
```

- **Translations.** App strings live in `src/features/language/translations/en.ts` (reference)
  and `fr.ts`. Add a key to both files, otherwise the build fails. Dev 2 owns these files:
  other developers add their keys in their PR and tag Dev 2.
- **The game is self-contained.** `FamilyGame` receives everything through its props and keeps
  its own texts in `src/features/family-game/data/`, so it can be shown by the `/family-break`
  route or by the `familyBreak` traversal event without changes.

## 9. Git branching strategy

```text
main                       always deployable, protected
├── feature/offline        Dev 1
├── feature/ui-traversal   Dev 2
└── feature/family-game    Dev 3
```

**Rules**

1. Never push directly to `main`.
2. Each developer works on their assigned branch.
3. Every feature reaches `main` through a pull request.
4. Changes are tested before merging (CI green + the checks in the PR template).
5. Do not modify files owned by another developer without coordination.
6. Keep `main` working: it must always install, lint, build and run.

**Daily routine**

```bash
git switch feature/family-game        # your branch
git pull                               # get your own latest work
git fetch origin
git merge origin/main                  # bring in what the others merged (do it daily)
# ...work, commit...
git push
```

Merge small PRs often (at least once a day near the deadline) rather than one big PR at the end.
For a larger piece of work you can branch from your feature branch
(`feature/family-game-score`) and open a PR into it.

### One-time GitHub setup (repository owner)

1. **Protect `main`**: *Settings → Branches → Add branch ruleset* (or *Add rule*) for `main`:
   - Require a pull request before merging, with 1 approval.
   - Require status checks to pass: **Lint, type-check and build** (appears after the first CI run).
   - Block force pushes and deletions.
2. **Invite the team**: *Settings → Collaborators → Add people* (Write access).
3. *Settings → General → Pull Requests*: allow **merge commits** only, and keep
   *Automatically delete head branches* disabled. The three feature branches are long-lived:
   squash or rebase merges would make them diverge from `main` after every PR.

## 10. Commit conventions

[Conventional Commits](https://www.conventionalcommits.org/), in English, imperative mood:

```text
<type>(<scope>): <short summary>
```

| Type | Use for |
| ---- | ------- |
| `feat` | A new feature |
| `fix` | A bug fix |
| `style` | Visual/CSS changes with no logic change |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `test` | Tests or test plans |
| `docs` | Documentation |
| `chore` | Tooling, dependencies, configuration |
| `perf` | Performance |

Scopes: `offline`, `pwa`, `traversal`, `events`, `language`, `theme`, `ui`, `game`, `app`, `ci`.

```text
feat(game): add bilingual quiz questions
fix(offline): show offline badge after page reload
style(ui): increase contrast of muted text in light mode
chore(pwa): precache game sounds
```

## 11. Pull request workflow

1. Push your branch and open a PR **into `main`**. The template appears automatically.
2. Fill in every section, especially **Testing performed** and **Potential integration risks**.
3. CI runs `npm ci`, `npm run lint`, `npm test` and `npm run build`. It must be green.
4. Request a review from at least one teammate (both if you touched a shared file or a contract).
5. Fix the review comments, then merge with **"Create a merge commit"** (not squash: see
   section 9). Tell the team so they merge `main` into their branch.

## 12. PWA and offline behaviour

How to use the network status hook and test the offline module: [`docs/offline/`](docs/offline/).

### What is configured

- **Web app manifest** (`vite.config.ts`): name, short name, colours, `standalone` display, icons
  64/192/512 + maskable 512 + Apple touch icon.
- **Service worker** generated by Workbox at build time (`dist/sw.js`), registered by
  `PwaStatusToast` (`src/features/offline`) via `virtual:pwa-register/react`.
- **Update strategy: prompt.** A new version is downloaded in the background; the user sees
  "A new version is available" and chooses when to reload. Nothing reloads until someone clicks
  **Update**, which reloads every open tab of the app. Details: [`docs/offline/pwa.md`](docs/offline/pwa.md).
- **Offline-ready message** the first time everything has been cached.
- **Offline navigation fallback**: any page URL opened offline (`/traversal`, `/family-break`…)
  is answered with the cached app shell, then the router displays the page.

### Caching strategy

| What | Strategy | Why |
| ---- | -------- | --- |
| App shell: `index.html`, JS/CSS chunks, icons, manifest, files imported from `src/assets` | **Precache** at install, versioned by content hash, old versions removed | The whole app must open in the tunnel |
| `public/games/**` (images, json, fonts, sounds) | **Precache** | The game must work offline even if it was never opened online |
| `public/images/**` (same origin) | **Stale While Revalidate** (`getlink-images`, 60 entries, 30 days, images only) | Stored once viewed, refreshed in the background |
| Any other request, including APIs and external sites | **Not cached** | No implicit caching of third-party data |

Things to know (full rules: [`docs/offline/cache-strategy.md`](docs/offline/cache-strategy.md)):

- Precached file types are listed in `workbox.globPatterns`.
- The build **fails** above **2 MiB** for one precached file or **5 MiB** for the whole precache.
- Game sounds: play them with the **Web Audio API**; `<audio>` cannot seek in a precached file.
- A missing file under `/images/` or `/games/` is a 404, never `index.html`.
- Caching an API needs an explicit runtime strategy (`NetworkFirst` with a timeout,
  expiration, `cacheableResponse`) added by PR and reviewed by Dev 1.
- `navigator.onLine === true` does not guarantee internet access. If a feature needs certainty,
  Dev 1 will add a reachability check to `@/features/offline`.

### How to test offline behaviour

The service worker is **disabled in `npm run dev`**. Always test with a production build:

```bash
npm run build
npm run preview          # http://localhost:4173
```

1. Open http://localhost:4173 in Chrome/Edge (a private window avoids old caches) and wait for
   the "ready to work offline" toast.
2. DevTools → **Application → Service workers**: `sw.js` is activated.
   **Application → Cache storage**: the precache lists the app files.
3. DevTools → **Network → Offline**, then reload and open `/traversal` and `/family-break` directly:
   everything opens, and the header pill shows **Offline**.
4. For the real test, stop `npm run preview` and reload: the app still opens.
5. To reset: **Application → Storage → Clear site data**.

The full checklist, including the update flow and installation, is in
[`tests/offline-checklist.md`](tests/offline-checklist.md). Run it for every PR that touches
caching, the service worker or offline assets.

Lighthouse (DevTools → Lighthouse) gives an extra check of the PWA criteria and accessibility.

## 13. Current status and remaining work

### Verified on the initial setup (2026-12-03)

- `npm install`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run dev`,
  `npm run preview` all succeed.
- In Edge (Chromium, automated): the pages render in FR/EN and dark/light, preferences persist,
  the service worker activates, and the app opens offline, both with DevTools offline emulation
  and with the preview server stopped (direct deep links and lazy-loaded pages included).
- The update flow was verified later (M2, see [`docs/offline/testing.md`](docs/offline/testing.md)).
- **Latest validation:** [`docs/offline/final-validation.md`](docs/offline/final-validation.md)
  (Chrome and Edge). The five crossing events and the family game are **not implemented** yet.
- **Not yet tested:** installation on a real phone, Safari/iOS and Firefox.

### Known issue

`npm audit` reports moderate advisories in `glob`/`minimatch`, pulled in by `workbox-build`
(used by `vite-plugin-pwa` at **build time only**; nothing ships to the browser). The only
automatic "fix" downgrades `vite-plugin-pwa` to an older major version, so it is not applied. Watch
for a `vite-plugin-pwa` / `workbox-build` update.

### Remaining tasks

**Dev 1 — Offline & Architecture**
- Run the full offline checklist on a real phone (Android Chrome, iOS Safari) and Firefox.
- Decide whether a reachability check is needed on top of `navigator.onLine`.
- Re-test caching with the real event and game assets once they exist (sizes, sound formats).
- Set up branch protection and invite collaborators (section 9).
- IndexedDB was evaluated and is not needed today
  ([why](docs/offline/architecture.md#local-data-storage)).

**Dev 2 — UI/UX & Traversal**
- Traversal page: timeline of the crossing.
- The five events (`turbulence`, `enterTunnel`, `ukControl`, `returnFrance`, `familyBreak`) and
  their animations, in `src/features/events` (respect `prefers-reduced-motion`).
- Embed `FamilyGame` for the `familyBreak` event.
- Complete the FR/EN translations and refine the light/dark palettes.
- Grow `components/ui` as needed (no duplicated components).

**Dev 3 — Mini-game & Integration**
- Bilingual quiz or train game in `src/features/family-game` (keep `FamilyGameProps`).
- Game content in `data/`, assets in `public/games/` (precached automatically).
- Score and local state, persisted with `usePersistentState`
  ([example](docs/offline/architecture.md#saving-game-progress-developer-3)).
- Integration testing across the three features, including offline (`tests/offline-checklist.md`).
