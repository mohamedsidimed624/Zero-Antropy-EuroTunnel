/// <reference types="vitest/config" />
import { statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Connect, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Cache strategy and limits are explained in docs/offline/cache-strategy.md.
const MiB = 1024 * 1024;
/** Everything precached is downloaded on the first visit. Exceeding a limit fails the build. */
const MAX_PRECACHED_FILE_BYTES = 2 * MiB;
const PRECACHE_BUDGET_BYTES = 5 * MiB;
/** Folders that only contain files: a missing one must be a 404, never the app's index.html. */
const ASSET_FOLDERS = /^\/(images|games)\//;

/**
 * Service worker counterpart of the rule above, for hosts that answer unknown paths with
 * index.html. Copied as source text into sw.js: it must not use anything declared outside.
 */
const spaFallbackIsNotFound = {
  fetchDidSucceed: ({ request, response }: { request: Request; response: Response }) => {
    const expectsHtml = /(\.html|\/)$/.test(new URL(request.url).pathname);
    const isHtml = response.headers.get('content-type')?.startsWith('text/html');
    return Promise.resolve(
      isHtml && !expectsHtml ? new Response('Not found', { status: 404 }) : response,
    );
  },
};

/** Makes `npm run dev` and `npm run preview` answer 404 for missing images and game files. */
function missingAssets404(): Plugin {
  const isFile = (file: string) => statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;
  const middleware =
    (root: string): Connect.NextHandleFunction =>
    (req, res, next) => {
      const { pathname } = new URL(req.url ?? '/', 'http://localhost');
      if (!ASSET_FOLDERS.test(pathname)) return next();

      // Only an existence check: nothing is read here, Vite serves (and guards) the file itself.
      const file = path.join(root, decodeURI(pathname));
      if ([file, path.join(file, 'index.html'), `${file}.html`].some(isFile)) return next();

      res.statusCode = 404;
      res.end('Not found');
    };

  return {
    name: 'getlink:missing-assets-404',
    configureServer(server) {
      server.middlewares.use(middleware(server.config.publicDir));
    },
    configurePreviewServer(server) {
      const { root, build } = server.config;
      server.middlewares.use(middleware(path.resolve(root, build.outDir)));
    },
  };
}

// Shared file: coordinate with the whole team before changing it (see README > Ownership).
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    missingAssets404(),
    VitePWA({
      // The app asks the user before activating a new version (see features/offline/PwaStatusToast).
      registerType: 'prompt',
      // Registration is done in code through `virtual:pwa-register/react`.
      injectRegister: false,
      // Icons are already precached by `workbox.globPatterns` below; avoid listing them twice.
      includeManifestIcons: false,
      manifest: {
        id: '/',
        name: 'Getlink — Crossing Experience',
        short_name: 'Getlink',
        description: 'Your journey continues, even offline.',
        lang: 'en',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#07111f',
        theme_color: '#0b1b33',
        icons: [
          { src: 'icons/pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // PRECACHE (downloaded at install, versioned by content hash):
        // the app shell (JS, CSS, HTML), icons, bundled assets and everything in public/games
        // (images, data, sounds), so the game works offline even if it was never opened online.
        globPatterns: [
          '**/*.{js,css,html,ico,png,jpg,jpeg,gif,svg,webp,avif,json,woff2,mp3,m4a,ogg,wav}',
        ],
        // public/images is NOT precached: those images are cached on first use (see runtimeCaching).
        globIgnores: ['images/**'],
        maximumFileSizeToCacheInBytes: MAX_PRECACHED_FILE_BYTES,
        manifestTransforms: [
          (entries) => {
            const total = entries.reduce((sum, entry) => sum + entry.size, 0);
            if (total > PRECACHE_BUDGET_BYTES) {
              const largest = [...entries]
                .sort((a, b) => b.size - a.size)
                .slice(0, 5)
                .map((entry) => `  ${(entry.size / MiB).toFixed(2)} MiB  ${entry.url}`);
              throw new Error(
                `Precache budget exceeded: ${(total / MiB).toFixed(2)} MiB, ` +
                  `limit ${PRECACHE_BUDGET_BYTES / MiB} MiB. Largest files:\n${largest.join('\n')}`,
              );
            }
            return { manifest: entries, warnings: [] };
          },
        ],
        // Any navigation (e.g. /traversal opened offline) is answered with the cached app shell.
        navigateFallback: 'index.html',
        // Never answer API-like routes or asset files with the app shell.
        navigateFallbackDenylist: [/^\/api\//, ASSET_FOLDERS],
        cleanupOutdatedCaches: true,
        // Control the page of the very first visit as soon as the worker is installed. Without this,
        // lazy pages opened offline before any reload fail to load. Does not skip the update prompt.
        clientsClaim: true,
        // RUNTIME CACHING: explicit, same-origin only. API calls and external requests have no
        // rule, so they always go to the network and are never cached; adding a strategy for
        // them must go through a PR reviewed by the Offline owner.
        runtimeCaching: [
          {
            // public/images: kept once viewed, then refreshed in the background.
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/images/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'getlink-images',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
                purgeOnQuotaError: true,
              },
              // Ask the server whether the file changed, whatever HTTP cache headers it sends.
              fetchOptions: { cache: 'no-cache' },
              plugins: [
                spaFallbackIsNotFound,
                {
                  // Only real, successful images enter the cache.
                  cacheWillUpdate: ({ response }) =>
                    Promise.resolve(
                      response.status === 200 &&
                        response.headers.get('content-type')?.startsWith('image/')
                        ? response
                        : null,
                    ),
                },
              ],
            },
          },
          {
            // public/games is precached: only missing or not precached files reach this rule.
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/games/'),
            handler: 'NetworkOnly',
            options: { plugins: [spaFallbackIsNotFound] },
          },
        ],
      },
      // The service worker is only generated for production builds: test it with `npm run build && npm run preview`.
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Unit tests (`npm test`) live next to the code they cover. Ignored by dev and build.
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    // Lets Testing Library unmount rendered components after every test.
    globals: true,
    // Undo spies (e.g. on navigator.onLine) between tests.
    restoreMocks: true,
  },
});
