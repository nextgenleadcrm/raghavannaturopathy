// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Live at https://nextgenleadcrm.github.io/raghavannaturopathy/ (GitHub Pages project site).
  site: 'https://nextgenleadcrm.github.io',
  base: '/raghavannaturopathy',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
