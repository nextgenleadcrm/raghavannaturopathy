// Client-side language switcher for same-URL English <-> Hindi toggling.
// Stores preference under localStorage key "rn-lang" and syncs with the header icon toggle.

export type ActiveLang = 'en' | 'hi';

interface I18nBundle {
  _meta?: { title?: string; description?: string };
  text?: Record<string, string>;
  html?: Record<string, string>;
  attr?: Record<string, string>;
}

const STORAGE_KEY = 'rn-lang';
const origText = new WeakMap<Element, string>();
const origHtml = new WeakMap<Element, string>();
const origAttrs = new WeakMap<Element, Record<string, string | null>>();
const bundleCache = new Map<string, Promise<I18nBundle>>();

let origTitle: string | null = null;
let origDesc: string | null | undefined;
let applyingToken = 0;

function getMetaDesc(): HTMLMetaElement | null {
  return document.querySelector<HTMLMetaElement>('meta[name="description"]');
}

function saveOriginals() {
  if (origTitle === null) origTitle = document.title;
  if (origDesc === undefined) origDesc = getMetaDesc()?.getAttribute('content') ?? null;

  document.querySelectorAll('[data-t]').forEach((el) => {
    if (!origText.has(el)) origText.set(el, el.textContent ?? '');
  });
  document.querySelectorAll('[data-th]').forEach((el) => {
    if (!origHtml.has(el)) origHtml.set(el, el.innerHTML);
  });
  document.querySelectorAll('[data-ta]').forEach((el) => {
    if (!origAttrs.has(el)) {
      const saved: Record<string, string | null> = {};
      const pairs = (el.getAttribute('data-ta') ?? '').split(';').filter(Boolean);
      for (const pair of pairs) {
        const eq = pair.indexOf('=');
        if (eq > 0) {
          const attrName = pair.slice(0, eq).trim();
          saved[attrName] = el.getAttribute(attrName);
        }
      }
      origAttrs.set(el, saved);
    }
  });
}

interface WindowWithHiBoot extends Window {
  __rnHiBoot?: Record<string, Promise<I18nBundle>>;
}

function fetchBundle(path: string): Promise<I18nBundle> {
  const existing = bundleCache.get(path);
  if (existing) return existing;
  const boot = (window as WindowWithHiBoot).__rnHiBoot;
  const p =
    boot?.[path] ??
    fetch(path)
      .then((r) => (r.ok ? (r.json() as Promise<I18nBundle>) : {}))
      .catch(() => ({}));
  bundleCache.set(path, p);
  return p;
}

function applyHindi(shared: I18nBundle, page: I18nBundle) {
  saveOriginals();
  const text = { ...(shared.text ?? {}), ...(page.text ?? {}) };
  const html = { ...(shared.html ?? {}), ...(page.html ?? {}) };
  const attr = { ...(shared.attr ?? {}), ...(page.attr ?? {}) };

  if (page._meta?.title) document.title = page._meta.title;
  if (page._meta?.description) getMetaDesc()?.setAttribute('content', page._meta.description);

  document.querySelectorAll<HTMLElement>('[data-t]').forEach((el) => {
    const key = el.dataset.t;
    if (key && key in text) el.textContent = text[key];
  });
  document.querySelectorAll<HTMLElement>('[data-th]').forEach((el) => {
    const key = el.dataset.th;
    if (key && key in html) el.innerHTML = html[key];
  });
  document.querySelectorAll<HTMLElement>('[data-ta]').forEach((el) => {
    const pairs = (el.dataset.ta ?? '').split(';').filter(Boolean);
    for (const pair of pairs) {
      const eq = pair.indexOf('=');
      if (eq <= 0) continue;
      const attrName = pair.slice(0, eq).trim();
      const key = pair.slice(eq + 1).trim();
      const val = attr[key] ?? text[key];
      if (val !== undefined && val !== '') el.setAttribute(attrName, val);
    }
  });
}

function restoreEnglish() {
  if (origTitle !== null) document.title = origTitle;
  const descEl = getMetaDesc();
  if (descEl && origDesc !== undefined && origDesc !== null) descEl.setAttribute('content', origDesc);

  document.querySelectorAll('[data-t]').forEach((el) => {
    const v = origText.get(el);
    if (v !== undefined) el.textContent = v;
  });
  document.querySelectorAll('[data-th]').forEach((el) => {
    const v = origHtml.get(el);
    if (v !== undefined) el.innerHTML = v;
  });
  document.querySelectorAll('[data-ta]').forEach((el) => {
    const saved = origAttrs.get(el);
    if (!saved) return;
    for (const [k, v] of Object.entries(saved)) {
      if (v === null) el.removeAttribute(k);
      else el.setAttribute(k, v);
    }
  });
}

function syncLangToggleButtons(lang: ActiveLang) {
  document.querySelectorAll<HTMLButtonElement>('[data-lang-toggle]').forEach((btn) => {
    const label = lang === 'hi' ? btn.dataset.labelEn ?? 'Switch to English' : btn.dataset.labelHi ?? 'Switch to Hindi';
    btn.setAttribute('aria-label', label);
    btn.title = label;
    btn.setAttribute('aria-pressed', String(lang === 'hi'));
  });
}

let fontWarmPromise: Promise<void> | null = null;

function ensureDevanagariFont(): Promise<void> {
  if (fontWarmPromise) return fontWarmPromise;
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return Promise.resolve();
  }
  const loadTasks: Promise<unknown>[] = [];
  document.fonts.forEach((face) => {
    if (/devanagari/i.test(face.family) && !/fallback/i.test(face.family) && face.status !== 'loaded') {
      loadTasks.push(face.load().catch(() => undefined));
    }
  });
  if (!loadTasks.length) {
    const anyLoaded = [...document.fonts].some(
      (f) => /devanagari/i.test(f.family) && !/fallback/i.test(f.family) && f.status === 'loaded',
    );
    if (anyLoaded) {
      fontWarmPromise = Promise.resolve();
      return fontWarmPromise;
    }
    const devVar = getComputedStyle(document.documentElement).getPropertyValue('--font-devanagari');
    const primary = devVar.split(',')[0]?.trim();
    if (primary) {
      for (const weight of ['400', '600', '700', '800']) {
        loadTasks.push(document.fonts.load(`${weight} 16px ${primary}`, 'अ').catch(() => undefined));
      }
    }
  }
  if (!loadTasks.length) {
    fontWarmPromise = Promise.resolve();
    return fontWarmPromise;
  }
  fontWarmPromise = Promise.race([
    Promise.allSettled(loadTasks),
    new Promise<void>((resolve) => setTimeout(resolve, 600)),
  ]).then(() => undefined);
  return fontWarmPromise;
}

function warmHindiAssets() {
  const root = document.documentElement;
  const base = root.dataset.i18nBase || '/';
  const pageKey = root.dataset.i18nPage || '404';
  void fetchBundle(`${base}i18n/hi/shared.json`);
  void fetchBundle(`${base}i18n/hi/${pageKey}.json`);
  void ensureDevanagariFont();
}

export async function setActiveLang(lang: ActiveLang, persist = true) {
  const token = ++applyingToken;
  const root = document.documentElement;

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* storage blocked */
    }
  }

  if (lang === 'hi') {
    const base = root.dataset.i18nBase || '/';
    const pageKey = root.dataset.i18nPage || '404';
    const [shared, page] = await Promise.all([
      fetchBundle(`${base}i18n/hi/shared.json`),
      fetchBundle(`${base}i18n/hi/${pageKey}.json`),
      ensureDevanagariFont(),
    ]);
    if (token !== applyingToken) return;
    root.dataset.lang = 'hi';
    root.lang = 'hi';
    applyHindi(shared, page);
  } else {
    root.dataset.lang = 'en';
    root.lang = 'en';
    restoreEnglish();
  }

  syncLangToggleButtons(lang);
  root.setAttribute('data-lang-ready', '');
  window.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

export function initI18n() {
  const root = document.documentElement;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    saved = null;
  }

  // A shared link can set the language: ?lang=hi opens the page in Hindi, ?lang=en in English.
  // It is not saved, so the visitor's own choice on the site is kept.
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  const wanted = fromUrl === 'hi' || fromUrl === 'en' ? fromUrl : saved;
  const initial: ActiveLang = wanted === 'hi' ? 'hi' : 'en';
  if (initial === 'hi') {
    void setActiveLang('hi', false);
  } else {
    syncLangToggleButtons('en');
    root.setAttribute('data-lang-ready', '');
  }

  document.querySelectorAll<HTMLButtonElement>('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('pointerenter', warmHindiAssets, { once: true });
    btn.addEventListener('focusin', warmHindiAssets, { once: true });
    btn.addEventListener('click', () => {
      const next: ActiveLang = root.dataset.lang === 'hi' ? 'en' : 'hi';
      void setActiveLang(next, true);
    });
  });
}

initI18n();
