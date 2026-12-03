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

M1 coverage: initial state (online and offline), reaction to `online` / `offline` events,
listener cleanup, header pill, detail panel, French and English.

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

## Results

| Date | Branch | Check | Result |
| ---- | ------ | ----- | ------ |
| 2026-12-03 | `feature/offline` (uncommitted) | `npm test` | 15 / 15 passed |
| 2026-12-03 | same | `npm run lint`, `typecheck`, `build` | passed |
| 2026-12-03 | same | Steps 1–5, automated in headless Edge 158 with emulated offline | 6 / 6 checks passed, no console errors |

**Not tested:** a real network loss (Wi-Fi off or airplane mode), Firefox, Safari / iOS,
a physical phone.

## Browser limitations

- DevTools "Offline" is an emulation. Also try turning Wi-Fi off before a demo.
- With `npm run preview` on `localhost`, the local server still answers when Wi-Fi is off.
- A computer with a virtual network adapter (VPN, virtual machine) may keep reporting online
  after Wi-Fi is turned off.

The wider PWA checklist (caching, updates, installation) is
[`tests/offline-checklist.md`](../../tests/offline-checklist.md).
