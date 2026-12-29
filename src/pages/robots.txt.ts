import type { APIRoute } from 'astro';

// robots.txt: every page may be crawled (pages that must stay out of search results are marked noindex
// in their HTML), and the sitemap is listed so search engines find every page.
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('sitemap-index.xml', site).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
