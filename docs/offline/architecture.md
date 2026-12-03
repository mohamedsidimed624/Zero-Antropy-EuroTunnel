# Offline & Architecture module

Owner: Developer 1. Code: `src/features/offline/`, `src/services/`, `src/types/`, and the PWA
part of `vite.config.ts`. Other features import only from `@/features/offline`.

## Layers

```text
browser APIs ──► services (no React) ──► hooks ──► components ──► public API (index.ts)
```

Only the service layer touches browser connectivity APIs, so there is one place to change and
one place to test.

## Milestones

| # | Deliverable | State |
| - | ----------- | ----- |
| M1 | Network status manager | Done, see [network-status.md](network-status.md) |
| M2 | PWA and service worker | Configured in the initial setup; **not yet validated** (update flow, installation untested) |
| M3 | Resource caching | Configured in the initial setup; **not yet validated** |
| M4 | Local data storage | `localStorage` helper only; IndexedDB not evaluated |
| M5 | Resilience testing | Manual checklist in [`tests/offline-checklist.md`](../../tests/offline-checklist.md); partly run |
| M6 | Integration and documentation | Not started |

PWA and caching documents (`pwa.md`, `cache-strategy.md`) will be written with M2 and M3.
Until then, see section 12 of the [README](../../README.md).

## Decisions

- **No context provider for network status.** `useSyncExternalStore` reads the browser state
  directly, so every caller is consistent without app-wide wiring.
- **No server reachability check.** There is no backend to check; see the limitations in
  [network-status.md](network-status.md).
- **No new runtime dependency** for M1. Vitest, Testing Library and jsdom are dev-only.
