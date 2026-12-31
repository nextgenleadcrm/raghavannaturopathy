// The site's pages, their content files, and published status inside this single repository.
import { langs, siteLang, siteUrl, sourceLang, uiApproved, type Lang } from './index';

export type View = 'home' | 'about' | 'contact' | 'privacy' | 'disclaimer' | 'disease' | 'doctors' | 'oncology' | 'nephrology';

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
  { path: '/oncology/', content: 'pages/oncology', view: 'oncology' },
  { path: '/nephrology/', content: 'pages/nephrology', view: 'nephrology' },
  { path: '/doctors/', content: 'pages/doctors', view: 'doctors' },
  { path: '/kidney/', content: 'diseases/kidney', view: 'disease' },
  { path: '/diabetes/', content: 'diseases/diabetes', view: 'disease' },
  { path: '/heart-diseases/', content: 'diseases/heart-diseases', view: 'disease' },
  { path: '/autoimmune-diseases/', content: 'diseases/autoimmune-diseases', view: 'disease' },
  { path: '/neurology/', content: 'diseases/neurology', view: 'disease' },
  { path: '/cancer/', content: 'diseases/cancer', view: 'disease' },
  { path: '/sexology/', content: 'diseases/sexology', view: 'disease' },
  { path: '/digestive/', content: 'diseases/digestive', view: 'disease' },
  { path: '/ageing-biology-longevity/', content: 'diseases/ageing-longevity', view: 'disease' },
  { path: '/stem-cell-biology-regenerative/', content: 'diseases/stem-cell-regenerative', view: 'disease' },
  { path: '/naturopathic-drug-discovery/', content: 'diseases/naturopathic-drug-discovery', view: 'disease' },
  { path: '/molecular-cellular-biology/', content: 'diseases/molecular-cellular-biology', view: 'disease' },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const files = import.meta.glob('../content/*/**/*.json', { eager: true, import: 'default' }) as Record<string, any>;

const file = (lang: Lang, key: string) => files[`../content/${lang}/${key}.json`];

export const hasContent = (lang: Lang, key: string): boolean => Boolean(file(lang, key));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getContent(lang: Lang, key: string): any {
  const data = file(lang, key);
  if (!data) throw new Error(`Missing content file src/content/${lang}/${key}.json`);
  return data;
}

const approved = (lang: Lang, key: string) => file(lang, key)?._translation?.status === 'approved';
const previewDrafts = import.meta.env.DEV && process.env.PREVIEW_DRAFTS === 'true';

export function isPublished(lang: Lang, key: string): boolean {
  if (!file(lang, key)) return false;
  if (lang === sourceLang) return true;
  if (previewDrafts) return Boolean(file(lang, 'settings') && file(lang, key));
  return uiApproved(lang) && approved(lang, 'settings') && approved(lang, key);
}

export const pageAt = (path: string) => pages.find((p) => p.path === path);

export function publishedLangs(path: string): Lang[] {
  const page = pageAt(path);
  if (!page) return [siteLang];
  return langs.filter((lang) => isPublished(lang, page.content));
}

export const isLive = (path: string): boolean => !pageAt(path) || publishedLangs(path).length > 0;
export const onThisSite = (path: string): boolean => publishedLangs(path).includes(siteLang);
export const pageUrl = (lang: Lang, path: string): string => siteUrl(lang, path);
