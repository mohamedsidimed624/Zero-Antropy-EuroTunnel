# Testing the offline module

## Automated tests

```bash
npm install
npm test             # run once
npm run test:watch   # re-run on change
```

Tests live next to the code (`src/**/*.test.ts(x)`), use Vitest with jsdom and Testing Library,
and are type-checked by `npm run build`.

Use `npm test` rather than `npx vitest`: on Windows, a terminal opened on a lowercase drive
(`d:\…`) makes `npx vitest` fail with "failed to find the runner". `scripts/vitest.mjs` fixes it.

Coverage:

- M1: initial state (online and offline), reaction to `online` / `offline` events, listener
  cleanup, header pill, detail panel, French and English.
- M2: when updates are checked and cleanup of those triggers, activation then reload, the toast
  messages and buttons.

The service worker itself cannot run in jsdom: use the manual test below.

## Manual test: network status (M1)

```bash
npm run build
npm run preview      # http://localhost:4173
```

In Chrome or Edge, open http://localhost:4173/network-status and open DevTools → Network.

| Step | Expected |
| ---- | -------- |
| 1. Load the page online | Header pill and card say **Online** |
| 2. Set throttling to **Offline** | Both switch to **Offline** without reloading |
| 3. Set it back to **No throttling** | Both return to **Online** without reloading |
| 4. Wait for the "ready to work offline" toast, set **Offline**, reload | The page opens and says **Offline** straight away |
| 5. Switch language | The same states in French: **En ligne** / **Hors ligne** |

`npm run dev` also works for steps 1–3, but not for step 4 (no service worker in development).

## Manual test: PWA and service worker (M2)

Use Chrome or Edge, in a **new profile or after "Clear site data"** (DevTools → Application →
Storage). Only one `vite preview` can run per project: stop any other one first.

```bash
npm run build
npm run preview      # http://localhost:4173
```

| Step | Expected |
| ---- | -------- |
| 1. Open the app, wait for "ready to work offline" | DevTools → Application: manifest without errors; `sw.js` **activated**; Cache storage lists `index.html`, `assets/`, `icons/` |
| 2. **Without reloading**, DevTools → Network → **Offline**, open *Family break* then *Crossing* from the menu | Both pages open |
| 3. Still offline, stop `npm run preview`, reload, then type `/traversal` and `/network-status` in the address bar | Both open, header says **Offline** |
| 4. Go back to **No throttling**. Change `onlineDetail` in `src/features/offline/data/strings.ts`, run `npm run build`, then `npm run preview` | |
| 5. Reload the open tab | "A new version is available."; the old text is still shown |
| 6. Click **Update** | The page reloads with the new text on `/network-status` |
| 7. Browser install button (address bar) | The app installs, opens in its own window and works offline |

Undo the text change afterwards.

## Results

| Date | Branch | Check | Result |
| ---- | ------ | ----- | ------ |
| 2026-12-03 | `feature/offline` (uncommitted) | `npm test` | 15 / 15 passed |
| 2026-12-03 | same | `npm run lint`, `typecheck`, `build` | passed |
| 2026-12-03 | same | Steps 1–5, automated in headless Edge 158 with emulated offline | 6 / 6 checks passed, no console errors |

### M2, 2026-12-03, headless Edge 158 on the production build served by `vite preview`

Automated with a temporary Playwright script (not part of the repository).

| Check | Before the M2 fixes | After |
| ----- | ------------------- | ----- |
| Manifest and icons served, declared sizes correct | pass | pass |
| No installability error reported by Edge | pass | pass |
| Worker registered and activated | pass | pass |
| 14 / 14 built files precached | pass | pass |
| First visit, server stopped, other pages opened without reload | **fail** | pass |
| Server stopped: reload and direct links | pass | pass |
| Server accepting connections but never answering | pass | pass |
| Update detected on reload, applied only on click | pass | pass |
| Dismissed update offered again | pass | pass |
| **Update** button in a first-visit tab | **fail** | pass |
| Update noticed on reconnection without reload | **fail** | pass |

`npm test` 27 / 27; lint, type check and build pass.

**Not tested:** a real network loss (Wi-Fi off or airplane mode), clicking the browser install
button, Firefox, Safari / iOS, a physical phone, a deployed HTTPS host.

## Browser limitations

- DevTools "Offline" is an emulation. Also try turning Wi-Fi off before a demo.
- With `npm run preview` on `localhost`, the local server still answers when Wi-Fi is off.
- A computer with a virtual network adapter (VPN, virtual machine) may keep reporting online
  after Wi-Fi is turned off.

The wider PWA checklist (caching, updates, installation) is
[`tests/offline-checklist.md`](../../tests/offline-checklist.md).
