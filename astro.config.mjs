// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// The dev server runs at the root (http://localhost:4321/). Builds keep the
// GitHub Pages project path, https://nextgenleadcrm.github.io/raghavannaturopathy/.
const isDev = process.argv.includes('dev');

// https://astro.build/config
export default defineConfig({
  site: 'https://nextgenleadcrm.github.io',
  base: isDev ? '/' : '/raghavannaturopathy',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
