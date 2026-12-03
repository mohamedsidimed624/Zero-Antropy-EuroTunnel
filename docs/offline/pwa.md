# PWA and service worker

How the app installs, starts offline and updates. Owner: Developer 1.
Caching choices per resource type: [cache-strategy.md](cache-strategy.md).

## Pieces

| Piece | Where |
| ----- | ----- |
| Manifest and Workbox settings | `vite.config.ts` (`VitePWA`) |
| Generated worker | `dist/sw.js`, built by `npm run build` (Workbox `generateSW`) |
| Registration and messages | `src/features/offline/components/PwaStatusToast.tsx`, mounted by `AppLayout` |
| Update detection and activation | `src/features/offline/services/serviceWorkerUpdates.ts` |
| Icons | `public/icons/`, regenerated with `npm run generate-pwa-assets` |

There is **no service worker in `npm run dev`**. Test with `npm run build && npm run preview`.

## Registration

`PwaStatusToast` calls `useRegisterSW()` from `virtual:pwa-register/react`, which registers
`/sw.js` with scope `/` as soon as the layout is shown. Nothing else must register a worker.

## Lifecycle

1. **Install.** The worker downloads every precached file (app shell, chunks, icons, manifest,
   `public/games`). The app then says "The app is ready to work offline."
2. **Activate.** Outdated precaches are removed and, through `clientsClaim`, the worker takes
   control of the page that is already open. No reload happens.
3. **Serve.** Precached files come from the cache without touching the network. Any page URL is
   answered with the cached `index.html`, then React Router shows the page.
4. **New version.** When `sw.js` differs, the new worker installs and **waits**. The user sees
   "A new version is available."
5. **Update.** Only when the user clicks **Update**, the waiting worker takes over and the page
   reloads. **Dismiss** keeps the current version; the offer returns on the next load. Closing
   every tab of the app also lets the new version take over at the next opening.

The app asks for a new version when a page loads, when the network returns, when it comes back to
the foreground and once an hour.

### Why `clientsClaim` and the extra reload code

- Without `clientsClaim`, the page of a **first visit** is not controlled until it is reloaded.
  A passenger who read "ready to work offline" and entered the tunnel got "Something went wrong"
  when opening the family game.
- `vite-plugin-pwa` reloads after an update only if the page was already controlled when it
  registered the worker. `activateUpdate()` also reloads on `controllerchange`, otherwise the
  **Update** button does nothing in a first-visit tab.

## Installation

The manifest declares `name`, `short_name`, `start_url`, `scope`, `display: standalone`, colours
and icons (64, 192, 512, maskable 512). The browser shows its own install button; the app has none.

## Deployment requirements

- **HTTPS** (service workers only run on HTTPS or `localhost`).
- Serve the app at the **root of the domain**. A sub-folder (e.g. GitHub Pages project site)
  needs Vite's `base`, the router `basename` and the manifest `id` to be adapted.
- Unknown paths must return `index.html` (SPA fallback).
- Do not set long HTTP cache lifetimes on `sw.js`, `index.html` or `manifest.webmanifest`.
  Files in `assets/` have hashed names and can be cached for long.

## For the other developers

- Clicking **Update** reloads **every open tab** that shows the offer. Persist anything that must
  survive a reload (for example a game score).
- Game assets and sounds: read [cache-strategy.md](cache-strategy.md) (formats, size limits,
  Web Audio). Ask Developer 1 before adding videos.

## Limitations

- The first visit needs a network, long enough to reach the "ready to work offline" message
  (about 30 s when each request takes 1.5 s). If it is cut earlier, pages not yet opened show an
  error screen until the next visit with a network.
- A forced reload (Ctrl+Shift+R) bypasses the service worker; offline it fails until a normal reload.
- Browsers may delete cached data (storage pressure, "clear browsing data", long inactivity).
- Not tested yet: real installation on a device, iOS Safari, Firefox, a deployed HTTPS host.
