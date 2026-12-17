// Languages and interface text (buttons, labels, menu, footer).
// Page text lives in src/content/<lang>/; the short interface text used by components lives in
// src/i18n/<lang>.json, with the same keys in every language. Hindi is the source.
// Plan: docs/plan/06-i18n-plan.md.
import { url } from '../lib/url';
import hi from './hi.json';
import en from './en.json';

// prefix: the URL path in front of a page of that language. English is the default and owns the main
// URLs; Hindi pages move under /hi/ once their English version is published (see pageUrl in ./pages).
export const languages = {
  en: { name: 'English', prefix: '' },
  hi: { name: 'हिन्दी', prefix: '/hi' },
} as const;

export type Lang = keyof typeof languages;
// The language visitors and search engines get first.
export const defaultLang: Lang = 'en';
// The language the content is written in: always complete, and every translation is checked against it.
export const sourceLang: Lang = 'hi';
export const langs = Object.keys(languages) as Lang[];

type Dict = { [key: string]: string | Dict };
const dictionaries: Record<Lang, Dict> = { hi, en };

function lookup(lang: Lang, key: string): string | Dict | undefined {
  let value: string | Dict | undefined = dictionaries[lang];
  for (const part of key.split('.')) {
    value = typeof value === 'object' ? value[part] : undefined;
  }
  return value;
}

// Interface text for a key such as "footer.clinicHeading". {name} placeholders are filled from vars.
// A missing key stops the build, so a page never ships with an empty label.
export function t(lang: Lang, key: string, vars: Record<string, string> = {}): string {
  const value = lookup(lang, key);
  if (typeof value !== 'string') {
    throw new Error(`Missing interface text "${key}" in src/i18n/${lang}.json`);
  }
  return value.replace(/\{(\w+)\}/g, (match, name) => vars[name] ?? match);
}

// All interface text of one group (for example "chat"), for React components that get it as props.
export function group(lang: Lang, key: string): Record<string, string> {
  const value = lookup(lang, key);
  if (typeof value !== 'object') {
    throw new Error(`Missing interface text group "${key}" in src/i18n/${lang}.json`);
  }
  return Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === 'string')) as Record<string, string>;
}

// True when the interface text of a language is approved (Hindi always is).
export function uiApproved(lang: Lang): boolean {
  if (lang === sourceLang) return true;
  const record = dictionaries[lang]._translation;
  return typeof record === 'object' && record.status === 'approved';
}

// URL of a path in a language, with the site's base path: localeUrl('hi', '/kidney/') -> /hi/kidney/.
// Use pageUrl() from ./pages for links to site pages: it knows which language each main URL shows.
export const localeUrl = (lang: Lang, path: string): string => url(languages[lang].prefix + path);
