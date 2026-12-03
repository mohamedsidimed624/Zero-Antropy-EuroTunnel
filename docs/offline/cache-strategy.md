# Cache strategy

What the app keeps for offline use, and what it never keeps. Owner: Developer 1.
Configuration: `vite.config.ts`. Lifecycle of the worker: [pwa.md](pwa.md).

## Overview

| Resource | Location | Strategy |
| -------- | -------- | -------- |
| `index.html`, JS and CSS chunks | build output | **Precache** |
| Images or sounds imported by code | `src/assets/` | **Precache** (hashed file names) |
| Icons, manifest | `public/icons/` | **Precache** |
| Game images, data, sounds | `public/games/` | **Precache** |
| Content images | `public/images/` | **Stale While Revalidate** (`getlink-images`) |
| API calls (`/api/…`) | none today | **Network only** (no rule) |
| Other origins | none today | **Network only** (no rule) |
| Fonts | system fonts | nothing to cache |

Not used: *Network First* (there is no API, and applying it to pages would slow them down on a bad
network); a separate *Cache First* or *Cache Only* rule (the precache already covers that need).

## Precache

Downloaded on the first visit, served without touching the network, replaced when a new version
of the app is activated.

Extensions precached: `js css html ico png jpg jpeg gif svg webp avif json woff2 mp3 m4a ogg wav`.
A file with another extension (for example `mp4`, `webm`, `ttf`, `txt`) is **not** available
offline.

### Size limits

| Limit | Value | If exceeded |
| ----- | ----- | ----------- |
| One precached file | 2 MiB | the build fails |
| Whole precache (initial download) | 5 MiB | the build fails and lists the 5 largest files |

Monitoring: every `npm run build` prints `precache N entries (X KiB)`, and CI runs the build.
On 2026-12-03 it was **14 entries, 379 KiB** (about 7 % of the budget).

If the budget is exceeded: compress (WebP images, mono MP3 at a low bit rate), shorten sounds, or
move non-essential images to `public/images/`, which does not count. Raising a limit is a decision
for the team: `MAX_PRECACHED_FILE_BYTES` and `PRECACHE_BUDGET_BYTES` in `vite.config.ts`.

## Content images (`public/images/`)

| Setting | Value |
| ------- | ----- |
| Cache name | `getlink-images` |
| Strategy | Stale While Revalidate: the cached copy is shown, a fresh one is fetched for next time |
| Entries | 60 at most, least recently used removed first |
| Age | 30 days |
| Storage full | the whole image cache is deleted (`purgeOnQuotaError`); the app itself is kept |
| Stored | only responses with status 200 **and** type `image/*` |
| Revalidation | `cache: 'no-cache'`, so the server is asked whatever its HTTP headers say |

Behaviour to know:

- An image is available offline only **after it has been viewed**.
- Images requested on the very first visit before the worker takes control are not stored. Put
  **essential** images in `src/assets/` (or `public/games/`), not in `public/images/`.
- A changed image shows the old copy once, then the new one. If the host sends a long
  `max-age`, the browser may reuse its own copy until the app is closed and reopened.
- An image deleted from the server stays displayed until it expires or is evicted.

## Missing files are 404

Hosts and dev servers often answer any unknown address with `index.html`. For `/images/` and
`/games/` that would hand HTML to an `<img>`, a `fetch().json()` or an audio decoder.

- The service worker turns such an HTML answer into a **404** and never stores it.
- `npm run dev` and `npm run preview` answer **404** directly.
- Opening a file address in the browser never shows the app in its place.

Offline, a file that is not cached gives a **network error** (broken image, rejected `fetch`).

## Never cached by the service worker

API calls and other origins have no rule: they always go to the network and fail offline. The
browser's own HTTP cache still follows the server's headers, so a future API must send
`Cache-Control: no-store` for data that must not be replayed. No personal data is cached.

## For Developer 3 (game assets)

- Put them in `public/games/`; they are available offline from the first visit, even if the game
  was never opened.
- Address them without query strings: `/games/data/quiz.json?v=2` is **not found** offline.
- Respect the size limits above. Check `response.ok`: a missing file is a 404.

### Sounds: use the Web Audio API

Precached files are served whole, without HTTP range requests. In Edge, an `<audio>` element
plays a precached sound offline but **ignores seeking**. Safari and iOS are known to require range
requests for media elements (not tested here). Fetch and decode the file instead:

```ts
// Create or resume the context from a user gesture (a click), or the browser stays silent.
const audioContext = new AudioContext();

async function loadSound(url: string): Promise<AudioBuffer> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sound not found: ${url}`);
  return audioContext.decodeAudioData(await response.arrayBuffer());
}

function playSound(buffer: AudioBuffer, fromSeconds = 0): AudioBufferSourceNode {
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext.destination);
  source.start(0, fromSeconds); // to seek: stop it and start a new source at another offset
  return source; // source.stop() stops the sound
}
```

The whole sound is decoded in memory: fine for effects and short clips, not for long tracks.
Prefer MP3 for compatibility. If the game needs `<audio>` with seeking, tell Developer 1: it
requires replacing the generated service worker with a hand-written one.

## For Developer 2 (UI)

Use `src/assets/` for images the interface cannot do without, `public/images/` for illustrations
that may be missing offline (give them an `alt` text).

## Hosting requirements

In addition to those in [pwa.md](pwa.md):

- The SPA fallback to `index.html` should exclude `/images/` and `/games/` (answer 404).
- Send `Cache-Control: no-cache` for `/images/` so changed images show up quickly.
