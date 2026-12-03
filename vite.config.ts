/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Shared file: coordinate with the whole team before changing it (see README > Ownership).
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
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
        // the app shell (JS, CSS, HTML), icons, bundled assets and everything in public/games,
        // so the family game works offline even if it was never opened online.
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,svg,webp,json,woff2}'],
        // public/images is NOT precached: those images are cached on first use (see runtimeCaching).
        globIgnores: ['images/**'],
        // Any navigation (e.g. /traversal opened offline) is answered with the cached app shell.
        navigateFallback: 'index.html',
        // Never answer API-like routes with the app shell.
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        // Control the page of the very first visit as soon as the worker is installed. Without this,
        // lazy pages opened offline before any reload fail to load. Does not skip the update prompt.
        clientsClaim: true,
        // RUNTIME CACHING: explicit, same-origin only. External requests are never cached;
        // adding a strategy for them must go through a PR reviewed by the Offline owner.
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/images/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'getlink-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [200] },
            },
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
