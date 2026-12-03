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
- M4: storage helper and `usePersistentState`: invalid or corrupted values, blocked or full
  storage, data that cannot be read is not erased.

The service worker itself cannot run in jsdom: use the manual tests below. CI runs `npm test` on
every pull request.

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

## Manual test: caching (M3)

The project has no image or sound yet, so add temporary ones (Windows paths shown):

```bash
mkdir -p public/games public/images
cp public/icons/pwa-192x192.png public/images/test.png
cp "C:/Windows/Media/chimes.wav" public/games/test.wav
npm run build
npm run preview      # new browser profile, or "Clear site data"
```

Wait for "ready to work offline", then in DevTools → Console:

```js
// 1. A viewed image
const img = new Image(); img.src = '/images/test.png'; document.body.append(img);
// 2. A missing file: expected 404
(await fetch('/images/nope.png')).status
```

DevTools → Application → Cache storage: `getlink-images` holds `test.png` only; the precache lists
`games/test.wav`. Then Network → **Offline**, stop the server and reload:

```js
// 3. The viewed image still loads
const again = new Image(); again.src = '/images/test.png'; document.body.append(again);
// 4. The sound plays, from the middle
const ctx = new AudioContext();
const buffer = await ctx.decodeAudioData(await (await fetch('/games/test.wav')).arrayBuffer());
const source = ctx.createBufferSource(); source.buffer = buffer; source.connect(ctx.destination);
source.start(0, buffer.duration / 2);
// 5. Expected: TypeError (not cached)
await fetch('/api/anything')
```

**Delete `public/images/test.png` and `public/games/test.wav` afterwards** (do not commit them).

## Results

The latest full run, with the PASS / FAIL / NOT TESTED table, is
[final-validation.md](final-validation.md). Earlier runs are kept below.

| Date | Branch | Check | Result |
| ---- | ------ | ----- | ------ |
| 2026-12-03 | `feature/offline` (uncommitted) | `npm test` | 15 / 15 passed |
| 2026-12-03 | same | `npm run lint`, `typecheck`, `build` | passed |
| 2026-12-03 | same | Steps 1–5, automated in headless Edge 158 with emulated offline | 6 / 6 checks passed, no console errors |

### M3, 2026-12-03, headless Edge 158, production build with temporary files

Two servers: `vite preview`, and a test server imitating an unhelpful host (`index.html` for any
missing file, `max-age=3600` on images, a fake `/api/` route).

| Check | Result |
| ----- | ------ |
| Missing `/images/` and `/games/` files are 404 (preview, dev, and through the worker) | pass |
| Game sound, data and sprite offline without opening the game; Web Audio playback and seeking | pass |
| Viewed image offline; unseen image broken; missing or query-string game file errors | pass |
| HTML answer for a missing file never stored; image displayed once added | pass |
| Changed image: new copy on the next view (`no-cache`) or after reopening (`max-age`) | pass |
| API and other-origin requests absent from every cache and failing offline | pass |
| 60-entry limit; 30-day expiry; purge when the storage quota is exceeded (simulated) | pass |
| Build fails above 2 MiB per file or 5 MiB total; `public/images` does not count | pass |
| M2 suite (11 checks + two-tab observation) and M1 suite (6 checks) re-run | pass |

**Not tested:** real game assets (none exist yet), MP3 and OGG decoding (WAV only), Safari / iOS,
Firefox, a deployed host, a physical phone.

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
