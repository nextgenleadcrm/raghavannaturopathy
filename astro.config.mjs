// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { checkI18n } from './scripts/check-i18n.mjs';
import { makeSizedImages } from './scripts/sized-images.mjs';

// The dev server runs at the root (http://localhost:4321/).
const isDev = process.argv.includes('dev');

// Where the build is published. Set SITE_TARGET when building:
//   github (default): GitHub Pages project path, https://nextgenleadcrm.github.io/raghavannaturopathy/
//   cloudflare:       Cloudflare Pages, served at the root. Set SITE_URL to the address it is served from
//                     (the *.pages.dev test address, or https://raghavannaturopathy.com after cutover).
// See docs/plan/04-hosting-move-plan.md.
const target = process.env.SITE_TARGET === 'cloudflare' ? 'cloudflare' : 'github';
const targets = {
  github: { site: 'https://nextgenleadcrm.github.io', base: '/raghavannaturopathy' },
  cloudflare: { site: process.env.SITE_URL || 'https://raghavannaturopathy.com', base: '/' },
};

// Languages (docs/plan/06-i18n-plan.md): English is the default at the main URLs; Hindi moves under /hi/
// page by page as each English page is published (src/i18n/pages.ts).
// Runs the language check (scripts/check-i18n.mjs) before every build; errors stop the build.
const i18nCheck = {
  name: 'i18n-check',
  hooks: {
    'astro:build:start': ({ logger }) => {
      const { errors, warnings } = checkI18n();
      for (const w of warnings) logger.warn(w);
      for (const e of errors) logger.error(e);
      if (errors.length) throw new Error(`Language check failed with ${errors.length} error(s). See above.`);
      logger.info(`Language check passed (${warnings.length} warning(s)).`);
    },
  },
};

// Smaller copies of the photos for srcset (scripts/sized-images.mjs), made before the dev server
// starts and before every build, so CMS uploads get them too.
const sizedImages = {
  name: 'sized-images',
  hooks: {
    'astro:config:setup': async ({ logger }) => {
      await makeSizedImages(logger);
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: targets[target].site,
  base: isDev ? '/' : targets[target].base,
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hi'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [react(), sitemap(), i18nCheck, sizedImages],
  // Fonts are downloaded from Google at build time and served from this site (no request to Google
  // from the visitor's browser). Only the weights the site uses. BaseLayout loads Devanagari on Hindi pages only.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Roboto',
      cssVariable: '--font-roboto',
      weights: [400, 500, 700],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      // Ends at Arial, not a generic family, so Hindi text can still fall through to Devanagari (global.css).
      fallbacks: ['Arial'],
    },
    {
      provider: fontProviders.google(),
      name: 'Archivo',
      cssVariable: '--font-archivo',
      weights: [600, 700, 800, 900],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Arial'],
    },
    {
      provider: fontProviders.google(),
      name: 'Noto Sans Devanagari',
      cssVariable: '--font-devanagari',
      weights: [400, 600, 700, 800],
      styles: ['normal'],
      subsets: ['devanagari'],
      fallbacks: ['sans-serif'],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
