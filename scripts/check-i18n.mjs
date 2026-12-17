// Language check for the site (docs/plan/06-i18n-plan.md, section 6).
// Runs at the start of every `astro build` (see astro.config.mjs) and on its own with `npm run check:i18n`.
//
// Hindi is the source. It checks:
// - interface text (src/i18n/<lang>.json): same keys as hi.json, no empty text, same {placeholders}.
//   A problem here stops the build.
// - translated content (src/content/<lang>/**/*.json): a Hindi file with the same name exists, the
//   "_translation" record is valid, and the file has the same fields, list lengths and no empty text
//   where Hindi has text. A problem stops the build when the file is approved; for a draft it is a warning.
//   A file with "origin": "own" in its record is written for its language, not translated from Hindi
//   (for example the English About page); it skips the field and staleness checks.
// - staleness: when a Hindi file has changed since its translation was made (the "sourceHash" in the
//   translation record no longer matches), it warns. Fix by updating the translation, then the hash.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = 'hi';
const STATUSES = ['draft', 'approved'];

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

function listJson(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return listJson(full);
    return name.endsWith('.json') ? [full] : [];
  });
}

// Short fingerprint of a Hindi file's content (formatting does not count).
export function sourceHash(file) {
  return createHash('sha256').update(JSON.stringify(readJson(file))).digest('hex').slice(0, 12);
}

const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

// Compares a translation with its Hindi source and returns the differences as text.
function compare(source, target, at = '') {
  const problems = [];
  const where = at || '(top)';
  if (typeof source === 'string') {
    if (typeof target !== 'string') problems.push(`${where}: should be text`);
    else if (source.trim() && !target.trim()) problems.push(`${where}: empty`);
    else if (placeholders(source) !== placeholders(target)) problems.push(`${where}: placeholders differ from Hindi`);
  } else if (Array.isArray(source)) {
    if (!Array.isArray(target)) problems.push(`${where}: should be a list`);
    else {
      if (source.length !== target.length) problems.push(`${where}: ${target.length} items, Hindi has ${source.length}`);
      for (let i = 0; i < Math.min(source.length, target.length); i++) {
        problems.push(...compare(source[i], target[i], `${at}[${i}]`));
      }
    }
  } else if (source && typeof source === 'object') {
    if (!target || typeof target !== 'object' || Array.isArray(target)) problems.push(`${where}: should be a group of fields`);
    else {
      for (const key of Object.keys(source)) {
        if (key.startsWith('_')) continue;
        const path = at ? `${at}.${key}` : key;
        if (!(key in target)) problems.push(`${path}: missing`);
        else problems.push(...compare(source[key], target[key], path));
      }
      for (const key of Object.keys(target)) {
        if (!key.startsWith('_') && !(key in source)) problems.push(`${at ? `${at}.${key}` : key}: not in the Hindi file`);
      }
    }
  }
  return problems;
}

export function checkI18n(root = process.cwd()) {
  const errors = [];
  const warnings = [];
  const rel = (file) => relative(root, file).replaceAll('\\', '/');

  // Interface text
  const uiDir = join(root, 'src/i18n');
  const uiSource = readJson(join(uiDir, `${SOURCE}.json`));
  for (const file of listJson(uiDir)) {
    if (file.endsWith(`${SOURCE}.json`)) continue;
    for (const p of compare(uiSource, readJson(file))) errors.push(`${rel(file)}: ${p}`);
  }

  // Translated content
  const contentDir = join(root, 'src/content');
  const sourceDir = join(contentDir, SOURCE);
  const langDirs = readdirSync(contentDir).filter((d) => d !== SOURCE && statSync(join(contentDir, d)).isDirectory());
  for (const lang of langDirs) {
    for (const file of listJson(join(contentDir, lang))) {
      const name = rel(file);
      const sourceFile = join(sourceDir, relative(join(contentDir, lang), file));
      if (!existsSync(sourceFile)) {
        errors.push(`${name}: no Hindi file ${rel(sourceFile)}`);
        continue;
      }
      const data = readJson(file);
      const record = data._translation;
      if (!record || !STATUSES.includes(record.status)) {
        errors.push(`${name}: needs "_translation": { "status": "draft" or "approved", ... }`);
        continue;
      }
      if (record.origin === 'own') continue;
      const report = record.status === 'approved' ? errors : warnings;
      for (const p of compare(readJson(sourceFile), data)) report.push(`${name} (${record.status}): ${p}`);
      const hash = sourceHash(sourceFile);
      if (record.sourceHash !== hash) {
        warnings.push(
          `${name}: ${rel(sourceFile)} has changed since this translation was made. ` +
            `Update the translation, then set "sourceHash": "${hash}".`,
        );
      }
    }
  }
  return { errors, warnings };
}

// Command line: npm run check:i18n
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { errors, warnings } = checkI18n();
  for (const w of warnings) console.warn(`warning: ${w}`);
  for (const e of errors) console.error(`error: ${e}`);
  console.log(`Language check: ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(errors.length ? 1 : 0);
}
