// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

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

// https://astro.build/config
export default defineConfig({
  site: targets[target].site,
  base: isDev ? '/' : targets[target].base,
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
