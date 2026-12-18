// The site's pages, their content files, and which languages each page is published in.
// Content files: src/content/<lang>/<content>.json. Hindi is the source and always published.
// A translation is published only when its file says "_translation": { "status": "approved" } and the
// interface text and site text of that language are approved too (docs/plan/06-i18n-plan.md, section 9).
//
// URLs: a page's main URL (/about/) shows English once its English version is published, and Hindi
// until then. When English is published, the Hindi version moves to /hi/about/. So every main URL
// always works, and no page exists twice in the same language.
import { defaultLang, langs, localeUrl, sourceLang, uiApproved, type Lang } from './index';
import { url } from '../lib/url';

export type View = 'home' | 'about' | 'contact' | 'privacy' | 'disclaimer' | 'disease';

export interface Page {
  path: string;
  content: string;
  view: View;
}

export const pages: Page[] = [
  { path: '/', content: 'home', view: 'home' },
  { path: '/about/', content: 'pages/about', view: 'about' },
  { path: '/contact/', content: 'pages/contact', view: 'contact' },
  { path: '/privacy-policy/', content: 'pages/privacy', view: 'privacy' },
  { path: '/medical-disclaimer/', content: 'pages/disclaimer', view: 'disclaimer' },
  { path: '/kidney/', content: 'diseases/kidney', view: 'disease' },
  { path: '/diabetes/', content: 'diseases/diabetes', view: 'disease' },
  { path: '/liver/', content: 'diseases/liver', view: 'disease' },
  { path: '/heart-diseases/', content: 'diseases/heart-diseases', view: 'disease' },
  { path: '/autoimmune-diseases/', content: 'diseases/autoimmune-diseases', view: 'disease' },
  { path: '/neurology/', content: 'diseases/neurology', view: 'disease' },
  { path: '/cancer/', content: 'diseases/cancer', view: 'disease' },
  { path: '/sexology/', content: 'diseases/sexology', view: 'disease' },
  { path: '/digestive/', content: 'diseases/digestive', view: 'disease' },
];

// Every content file of every language, read at build time.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const files = import.meta.glob('../content/*/**/*.json', { eager: true, import: 'default' }) as Record<string, any>;

const file = (lang: Lang, key: string) => files[`../content/${lang}/${key}.json`];

// Content of one file, for example getContent('hi', 'diseases/kidney').
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getContent(lang: Lang, key: string): any {
  const data = file(lang, key);
  if (!data) throw new Error(`Missing content file src/content/${lang}/${key}.json`);
  return data;
}

const approved = (lang: Lang, key: string) => file(lang, key)?._translation?.status === 'approved';

// Dev server only: PREVIEW_DRAFTS=true shows draft translations too, so they can be reviewed in the
// browser before approval. A build never publishes drafts.
const previewDrafts = import.meta.env.DEV && process.env.PREVIEW_DRAFTS === 'true';

// True when a content file is published in a language.
export function isPublished(lang: Lang, key: string): boolean {
  if (lang === sourceLang) return true;
  if (previewDrafts) return Boolean(file(lang, 'settings') && file(lang, key));
  return uiApproved(lang) && approved(lang, 'settings') && approved(lang, key);
}

const pageAt = (path: string) => pages.find((p) => p.path === path);

// Languages a page is published in (English first).
export function publishedLangs(path: string): Lang[] {
  const page = pageAt(path);
  return page ? langs.filter((lang) => isPublished(lang, page.content)) : [sourceLang];
}

// The language shown at a page's main URL: English once published, Hindi until then.
export function mainLang(path: string): Lang {
  const page = pageAt(path);
  return page && isPublished(defaultLang, page.content) ? defaultLang : sourceLang;
}

// Link to a site page in a language. Falls back to the Hindi page while the translation is not
// published, so a partly translated site never links to a missing page.
export function pageUrl(lang: Lang, path: string): string {
  const page = pageAt(path);
  if (!page) return localeUrl(lang, path);
  const target = isPublished(lang, page.content) ? lang : sourceLang;
  return target === mainLang(path) ? url(path) : localeUrl(target, path);
}
