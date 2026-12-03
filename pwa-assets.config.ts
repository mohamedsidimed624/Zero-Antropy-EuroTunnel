import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Regenerates the PNG/ICO icons in public/icons from public/icons/logo.svg.
// Run `npm run generate-pwa-assets` after changing the logo, then commit the generated files.
const BRAND_BACKGROUND = '#0b1b33';

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: {
      ...minimal2023Preset.maskable,
      resizeOptions: { background: BRAND_BACKGROUND, fit: 'contain' },
    },
    apple: {
      ...minimal2023Preset.apple,
      resizeOptions: { background: BRAND_BACKGROUND, fit: 'contain' },
    },
  },
  images: ['public/icons/logo.svg'],
});
