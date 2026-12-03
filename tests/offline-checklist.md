# Offline test checklist

Manual checks to run before merging any PR that touches the service worker, caching,
`vite.config.ts`, or assets that must work offline (`public/games`, `public/images`, `src/assets`).

The service worker only exists in production builds, so **never test offline with `npm run dev`**.

## 1. Build and serve

```bash
npm run build
npm run preview          # http://localhost:4173
```

Use Chrome or Edge. For a clean run, open a private window (no old service worker or cache).

## 2. First visit (online)

- [ ] The home page loads; the status pill says **Online**.
- [ ] After a few seconds a toast says **"The app is ready to work offline."**
- [ ] DevTools → Application → Service workers: `sw.js` is **activated and is running**.
- [ ] DevTools → Application → Cache storage: a `workbox-precache-…` cache lists `index.html`, the JS/CSS in `assets/`, the icons and every file in `games/`.

## 3. Offline (DevTools emulation)

DevTools → Network → throttling: **Offline**. Then:

- [ ] **Before any reload**, open *Crossing* and *Family break* from the menu: both open.
- [ ] Reload: the app opens, and the status pill says **Offline**.
- [ ] Open `/traversal` and `/family-break` directly in the address bar: both open.
- [ ] Navigate with the header links: every page opens, no blank screen.
- [ ] The console shows no errors except the expected failed network requests.
- [ ] Switch back to **No throttling**: the status pill returns to **Online**.

## 4. Offline (server stopped) — the real test

- [ ] Stop `npm run preview` (Ctrl+C) and make sure http://localhost:4173 no longer answers in a new tab without a service worker (e.g. another browser).
- [ ] In the tab used above, reload and open `/traversal` and `/family-break` directly: they still open.

## 5. Update flow

- [ ] Change a visible text, run `npm run build`, restart `npm run preview`.
- [ ] Reload the open tab: a toast says **"A new version is available."**
- [ ] Click **Update**: the page reloads with the new text.
- [ ] Same test in a tab that was **never reloaded** since its first visit: **Update** reloads it too.

## 6. Installability

- [ ] DevTools → Application → Manifest: no errors, icons displayed (including maskable).
- [ ] The browser offers to install the app; the installed app opens and works offline.

## Last verified

| Date       | Commit / branch | Browser   | Result |
| ---------- | --------------- | --------- | ------ |
| 2026-12-03 | initial setup   | Edge (Chromium), headless | Sections 2–4 automated and passing; 5–6 not yet run |
| 2026-12-03 | M2, `feature/offline` | Edge 158, headless | Sections 2–5 automated and passing; section 6: manifest checks only |
