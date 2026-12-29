// Single-repo i18n parity check (src/i18n/{en,hi}.json and src/content/{en,hi}/**/*.json).
// Runs at the start of `astro build` and via `npm run check:i18n`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_LANG = 'en';
const SECOND_LANG = 'hi';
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

const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

// Compares English and Hindi JSON structures, ensuring every key, list length, and placeholder matches.
function compare(base, target, at = '') {
  const problems = [];
  const where = at || '(top)';
  if (typeof base === 'string') {
    if (typeof target !== 'string') problems.push(`${where}: should be text`);
    else if (base.trim() && !target.trim()) problems.push(`${where}: empty`);
    else if (placeholders(base) !== placeholders(target)) problems.push(`${where}: placeholders differ`);
  } else if (Array.isArray(base)) {
    if (!Array.isArray(target)) problems.push(`${where}: should be a list`);
    else {
      if (base.length !== target.length) problems.push(`${where}: ${target.length} items, ${BASE_LANG} has ${base.length}`);
      for (let i = 0; i < Math.min(base.length, target.length); i++) {
        problems.push(...compare(base[i], target[i], `${at}[${i}]`));
      }
    }
  } else if (base && typeof base === 'object') {
    if (!target || typeof target !== 'object' || Array.isArray(target)) problems.push(`${where}: should be an object`);
    else {
      for (const key of Object.keys(base)) {
        if (key.startsWith('_')) continue;
        const path = at ? `${at}.${key}` : key;
        if (!(key in target)) problems.push(`${path}: missing`);
        else problems.push(...compare(base[key], target[key], path));
      }
      for (const key of Object.keys(target)) {
        if (!key.startsWith('_') && !(key in base)) problems.push(`${at ? `${at}.${key}` : key}: extra key not in ${BASE_LANG}`);
      }
    }
  }
  return problems;
}

export function checkI18n(root = process.cwd()) {
  const errors = [];
  const warnings = [];
  const rel = (file) => relative(root, file).replaceAll('\\', '/');

  // Interface text: compare en.json and hi.json
  const uiBaseFile = join(root, 'src/i18n', `${BASE_LANG}.json`);
  const uiSecondFile = join(root, 'src/i18n', `${SECOND_LANG}.json`);
  if (!existsSync(uiSecondFile)) {
    errors.push(`Missing interface dictionary ${rel(uiSecondFile)}`);
  } else {
    for (const p of compare(readJson(uiBaseFile), readJson(uiSecondFile))) {
      errors.push(`${rel(uiSecondFile)}: ${p}`);
    }
  }

  // Content files: compare every file in src/content/en with src/content/hi
  const baseDir = join(root, 'src/content', BASE_LANG);
  const secondDir = join(root, 'src/content', SECOND_LANG);

  if (!existsSync(secondDir)) {
    warnings.push(`No ${SECOND_LANG} content directory yet (${rel(secondDir)}).`);
    return { errors, warnings };
  }

  for (const baseFile of listJson(baseDir)) {
    const relPath = relative(baseDir, baseFile);
    const secondFile = join(secondDir, relPath);
    const secondName = rel(secondFile);
    if (!existsSync(secondFile)) {
      warnings.push(`${secondName}: missing ${SECOND_LANG} translation file`);
      continue;
    }
    const data = readJson(secondFile);
    const record = data._translation;
    if (!record || !STATUSES.includes(record.status)) {
      errors.push(`${secondName}: needs "_translation": { "status": "draft" or "approved", ... }`);
      continue;
    }
    const target = record.status === 'approved' ? errors : warnings;
    for (const p of compare(readJson(baseFile), data)) {
      target.push(`${secondName} (${record.status}): ${p}`);
    }
  }

  // Check for orphan files in src/content/hi that are missing in src/content/en
  for (const secondFile of listJson(secondDir)) {
    const relPath = relative(secondDir, secondFile);
    const baseFile = join(baseDir, relPath);
    if (!existsSync(baseFile)) {
      errors.push(`${rel(secondFile)}: missing matching ${BASE_LANG} file ${rel(baseFile)}`);
    }
  }

  return { errors, warnings };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { errors, warnings } = checkI18n();
  for (const w of warnings) console.warn(`warning: ${w}`);
  for (const e of errors) console.error(`error: ${e}`);
  console.log(`Language check: ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(errors.length ? 1 : 0);
}
