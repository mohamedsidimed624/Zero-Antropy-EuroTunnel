# Final validation

Date: 2026-12-03. Tested: `feature/offline` (commit `43b55e82` plus the M3–M6 changes not yet
committed at the time of testing).

## Verdict

**The project is not complete.** The offline foundation passes its checks. The five crossing events
and the family game are not implemented in any branch: `feature/ui-traversal` and
`feature/family-game` held no commit beyond the initial setup.

## How it was tested

- Windows 10, Node 24.11.1.
- Chrome 158.0.8127.89 and Edge 158.0.4370.45, **headless and automated** (Playwright scripts kept
  outside the repository).
- Production build served by `npm run preview`, plus test servers for slow, silent and
  "unhelpful" hosts.
- "Offline" means the browser's network emulation together with a stopped server. No real network
  was cut.
- Mobile means emulation (viewport widths and a Pixel 7 profile), not a physical phone.

## Acceptance criteria

PASS = executed and met. FAIL = not met. NOT TESTED = not executed or nothing to test.

### The challenge's five events

| Criterion | Result | Note |
| --------- | ------ | ---- |
| Turbulence: slight screen shake | **FAIL** | Not implemented |
| Tunnel entry: dark mode | **FAIL** | Not implemented (only the manual theme button exists) |
| British border control: switch to English | **FAIL** | Not implemented (only the manual language button exists) |
| Return to France: switch to French | **FAIL** | Not implemented |
| Family break: start an offline activity | **FAIL** | The page opens offline but shows "Coming soon" |
| Events do not disturb offline state | NOT TESTED | No events. `useNetworkStatus()` is read-only, so they cannot set it |
| Event animations do not block the app | NOT TESTED | No animations |

### Network resilience

| Criterion | Result | Note |
| --------- | ------ | ---- |
| Normal online use | PASS | No console error, failed request or HTTP error |
| Offline mode: indicator and pages | PASS | |
| First visit prepares the app | PASS | |
| Offline right after the first visit, no reload | PASS | After the "ready to work offline" message |
| Offline navigation, reload, direct addresses | PASS | |
| Slow network (1.5 s per response) | PASS | First screen 4–5 s, **ready after 31–32 s**, then under 1 s |
| Server accepting connections but never answering | PASS | Pages come from the cache; the header still says "Online" |
| Connection lost and restored | PASS | Indicator follows without reload |
| Connection lost before "ready" | PASS for recovery | Unseen pages show an error screen until the next online visit |
| Real network loss (Wi-Fi off, airplane mode) | NOT TESTED | |

### PWA

| Criterion | Result | Note |
| --------- | ------ | ---- |
| Manifest valid, icons served | PASS | |
| Service worker registered and activated | PASS | |
| Precache complete | PASS | 14 / 14 files |
| Runtime image cache, 404 for missing files | PASS | Temporary test files |
| Expiry (30 days), 60-entry limit | PASS | |
| Storage quota exceeded | PASS | Quota simulated |
| Update detected; accepted; dismissed | PASS | |
| Several tabs | PASS | **Update** reloads all tabs offering it |
| New version deployed under an open tab | PASS | Old pages keep working; after update the new files work offline |
| Preferences and stored data survive an update | PASS | Score tested with a stand-in key |
| Installing the app with the browser button | NOT TESTED | Only installability errors checked (none) |
| Deployed HTTPS host | NOT TESTED | |

### Application

| Criterion | Result | Note |
| --------- | ------ | ---- |
| Starts without errors (`dev` and `preview`) | PASS | |
| All existing pages reachable | PASS | `/network-status` has no menu link: type the address |
| Consistent interface | NOT TESTED | No design review; two screenshots checked, and several pages are placeholders |
| French and English, online and offline, remembered | PASS | |
| Light and dark, online and offline, remembered | PASS | Contrast not audited |
| App still works when browser storage is blocked | PASS | |
| No horizontal page overflow at 320–1280 px | PASS | 100 combinations of width, page, language, theme |
| Menu fits on narrow screens | **FAIL** (minor) | Scrolls sideways: FR at 320, 360 and 390 px, EN at 320 px |
| Family activity usable offline | **FAIL** | No activity |
| Game assets available offline | NOT TESTED with real assets | Mechanism passes with temporary files |
| Game progress preserved | NOT TESTED | No game |
| Integration of the other branches | NOT TESTED | Nothing to integrate |

### Build and tooling

| Criterion | Result | Note |
| --------- | ------ | ---- |
| `npm test` | PASS | 37 / 37 |
| `npm run lint`, `npm run typecheck` | PASS | |
| `npm run build` | PASS | Precache 14 entries, 379 KiB (limit 5 MiB); main script 110 kB gzip |
| `npm run preview` on that build | PASS | 6 / 6 network checks in each browser |
| Clean clone: `npm ci`, lint, type check, test, build | PASS | |
| CI on GitHub with the new test step | NOT TESTED | Runs after the next push and pull request |

### Browsers and devices

| Target | Result |
| ------ | ------ |
| Chrome 158, desktop | PASS for the foundation |
| Edge 158, desktop | PASS for the foundation |
| Mobile layout (emulated) | PASS, except the menu note above |
| Firefox | NOT TESTED (not installed) |
| Safari, iOS | NOT TESTED |
| Physical phone | NOT TESTED |

Do not announce support for an untested browser.

## Automated browser suites

| Suite | Chrome | Edge |
| ----- | ------ | ---- |
| Network status (M1) | 6 / 6 | 6 / 6 |
| Service worker and updates (M2) | 12 / 12 | 12 / 12 |
| Cache strategy (M3) | 17 / 17 | 17 / 17 |
| Final validation (this phase) | 13 / 19 | 13 / 19 |
| Dev server 404 rules (no browser) | 8 / 8 | |

The 6 final-validation failures are the five events and the narrow menu. The first Chrome run of
the M2 suite scored 10 / 12 because the test script failed to stop its own server; the full re-run
scored 12 / 12.

## Known limitations

- "Online" means the browser sees a network, not that a server answers.
- The first visit needs a network until the "ready to work offline" message.
- **Update** reloads the page: anything held only in memory is lost.
- Two open tabs do not share preference changes until reloaded; the last change wins.
- Images in `public/images/`: unseen ones are missing offline; a changed one shows the old copy
  once; a deleted one stays displayed (details in [cache-strategy.md](cache-strategy.md)).
- `<audio>` cannot seek in a precached sound: use the Web Audio API.
- The app must be served at the root of a domain, over HTTPS (or `localhost`).
- `npm audit` reports moderate advisories in `workbox-build` (build time only).

## Demo procedure

This shows what exists today: the offline foundation. Do not present the header's language and
theme buttons as the challenge events.

**Preparation (with a network)**

1. `npm ci`, then `npm run build`, then `npm run preview`.
2. In Chrome or Edge, open a **new profile** or clear the site data, then open
   http://localhost:4173.
3. Wait for **"The app is ready to work offline."**

**Demonstration**

| Step | Action | What the jury sees |
| ---- | ------ | ------------------ |
| 1 | Show the home page | Header pill **Online** |
| 2 | DevTools → Network → **Offline**, and stop the preview server (Ctrl+C) | Pill switches to **Offline** |
| 3 | Open *Crossing*, then *Family break* | Pages open (placeholders) |
| 4 | Switch language and theme | Everything keeps working |
| 5 | Reload, then type `/network-status` in the address bar | App restarts offline in the chosen language and theme |
| 6 | Set Network back to **No throttling** | Pill returns to **Online** |

Optional update demonstration: restart the server, change a visible text, `npm run build`,
`npm run preview`, reload, click **Update**. Rehearse it first and undo the change.

Run the demo on the computer that serves the app. A phone reaching it over `http://<ip>:4173` gets
no service worker (not a secure context); use the DevTools device toolbar to show a mobile layout.

## Remaining work

| Priority | Task | Owner |
| -------- | ---- | ----- |
| Blocking | The five events and the crossing timeline | Developer 2 |
| Blocking | The offline family activity | Developer 3 |
| Blocking | Merge both, then re-run this validation with real assets | Everyone |
| High | One real network cut and one install on a real device (needs an HTTPS host) | Developer 1 |
| Medium | Firefox and Safari / iOS | Developer 1 |
| Low | Menu on narrow screens (`src/components/layout/MainNav.tsx`) | Developer 2 |

Integration instructions: [architecture.md](architecture.md#integrating-features).
