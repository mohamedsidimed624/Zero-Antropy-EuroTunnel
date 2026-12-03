# Network status manager

Tells the app whether the **browser** currently has a network. Owner: Developer 1.

## Usage

Import only from `@/features/offline`. No provider or setup is needed.

```tsx
import { useNetworkStatus } from '@/features/offline';

function Example() {
  const { isOnline } = useNetworkStatus(); // re-renders when connectivity changes

  return <p>{isOnline ? 'online' : 'offline'}</p>;
}
```

| Export | Use it for |
| ------ | ---------- |
| `useNetworkStatus()` | React components. Returns `NetworkStatus` (`{ isOnline: boolean }`, from `@/types`) |
| `isBrowserOnline()` | One-off check outside React |
| `subscribeToNetworkStatus(onChange)` | Outside React. Returns an unsubscribe function: call it |
| `<NetworkStatusIndicator />` | Small pill, already in the header. Announced to screen readers |
| `<NetworkStatusPanel />` | Larger card with an explanation, bilingual, embeddable anywhere |
| `<NetworkStatusPage />` | Demo page at `/network-status` (not in the navigation) |

Outside React:

```ts
const unsubscribe = subscribeToNetworkStatus(() => {
  console.log(isBrowserOnline() ? 'back online' : 'offline');
});
// later
unsubscribe();
```

## What `isOnline` means

It is `navigator.onLine`, updated by the browser's `online` and `offline` events.

- `false`: the browser has no network. Reliable.
- `true`: a network interface is up. **It does not prove** that the internet or any server is
  reachable: captive portals, a Wi-Fi without internet access or a very weak signal all report
  `true`.

Server availability is a separate question. The app has no backend today, so nothing checks it.
If a feature starts calling a server, handle the failed or slow request itself (timeout and
fallback); do not infer success from `isOnline`.

There is also no "degraded connection" state: only online or offline.

## Network status is not the crossing scenario

- **Network status** (this module) describes the real browser.
- **Traversal events** (`enterTunnel`, `ukControl`…) describe the simulated journey.

A traversal event must not fake `isOnline`, and offline features must not wait for a traversal
event. If the story needs a "no signal in the tunnel" message, keep it in the traversal state.

## For Developer 2 (UI/UX and traversal)

Use the hook for banners or timeline hints. Add `role="status"` only if the header pill does not
already say the same thing, otherwise screen readers announce it twice.

## For Developer 3 (mini-game)

The game should behave the same online and offline, so it normally does not need this module.
Do not disable or block game features based on `isOnline`. `FamilyGameProps` is unchanged.

## Testing your own component

```ts
vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
act(() => window.dispatchEvent(new Event('offline')));
```

## Files

```text
src/types/network.ts                      NetworkStatus contract
src/features/offline/
├── services/networkStatus.ts             the network service (browser APIs live here only)
├── hooks/useNetworkStatus.ts             React binding (useSyncExternalStore)
├── components/NetworkStatusIndicator.tsx header pill
├── components/NetworkStatusPanel.tsx     detailed card
├── data/strings.ts                       FR/EN explanations of the panel
├── NetworkStatusPage.tsx                 demo page
└── testUtils.ts                          test helpers (internal)
```

The short labels "Online" / "Offline" come from the shared `network.*` translation keys.
