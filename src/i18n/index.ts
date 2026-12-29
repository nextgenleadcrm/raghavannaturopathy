// Languages and interface text (buttons, labels, menu, footer).
// Both English and Hindi live inside this single repository and switch in-place on the same URL.
import { url } from '../lib/url';
import site from './site.json';

const env = (name: string) => (typeof process !== 'undefined' ? process.env[name] : undefined);
export const languages = {
  en: { name: 'English', site: env('EN_SITE_URL') || site.sites.en },
  hi: { name: 'हिन्दी', site: env('HI_SITE_URL') || site.sites.hi },
} as const;

export type Lang = keyof typeof languages;
export const siteLang = site.lang as Lang;
export const defaultLang: Lang = 'en';
export const sourceLang: Lang = 'en';
export const langs = Object.keys(languages) as Lang[];

export type Dict = { [key: string]: string | Dict };
const dictionaries = import.meta.glob<Dict>('./{hi,en}.json', { eager: true, import: 'default' });
export const dictionary = (lang: Lang): Dict | undefined => dictionaries[`./${lang}.json`];

function lookup(lang: Lang, key: string): string | Dict | undefined {
  let value: string | Dict | undefined = dictionary(lang);
  for (const part of key.split('.')) {
    value = typeof value === 'object' ? value[part] : undefined;
  }
  return value;
}

export function t(lang: Lang, key: string, vars: Record<string, string> = {}): string {
  const value = lookup(lang, key);
  if (typeof value !== 'string') {
    throw new Error(`Missing interface text "${key}" in src/i18n/${lang}.json`);
  }
  return value.replace(/\{(\w+)\}/g, (match, name) => vars[name] ?? match);
}

export function group(lang: Lang, key: string): Record<string, string> {
  const value = lookup(lang, key);
  if (typeof value !== 'object') {
    throw new Error(`Missing interface text group "${key}" in src/i18n/${lang}.json`);
  }
  return Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === 'string')) as Record<string, string>;
}

export function uiApproved(lang: Lang): boolean {
  if (lang === sourceLang) return true;
  const record = dictionary(lang)?._translation;
  return typeof record === 'object' && record.status === 'approved';
}

// All routes live inside this single repository with base-path handling.
export const siteUrl = (_lang: Lang, path: string): string => url(path);
