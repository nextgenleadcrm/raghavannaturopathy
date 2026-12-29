// Static JSON endpoint emitting Hindi translation bundles at /i18n/hi/<slug>.json.
import type { APIRoute } from 'astro';
import { buildBundle, listBundleSlugs } from '../../../lib/i18n-bundles';

export function getStaticPaths() {
  return listBundleSlugs().map((slug) => ({
    params: { slug },
  }));
}

export const GET: APIRoute = ({ params }) => {
  const slug = params.slug ?? 'shared';
  const bundle = buildBundle(slug);
  return new Response(JSON.stringify(bundle), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': import.meta.env.DEV ? 'no-store' : 'public, max-age=3600',
    },
  });
};
